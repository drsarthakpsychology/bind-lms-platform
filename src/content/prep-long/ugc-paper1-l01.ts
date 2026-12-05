import type { LongQA } from "@/lib/prep/long-types";

const S = "ugc-paper1" as const;

export const UGC_PAPER1_L01: LongQA[] = [
  {
    id: "gp-l01-001",
    subject: S,
    topic: "teaching-levels",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Describe the memory, understanding and reflective levels of teaching. How should a college teacher use them?",
    plan: ["Introduce the idea of levels", "Memory level", "Understanding level", "Reflective level", "Use in college teaching"],
    answer: `## Levels of teaching
Teaching can aim at different depths of learning. A widely taught classification, linked to Herbart, Morrison and Hunt, describes three levels that build on each other: memory, understanding and reflection.

## Memory level
- Aim: to help learners remember facts, definitions and information.
- Teacher's role: dominant; presents material in an organised sequence, uses drill and repetition.
- Learner's role: passive, memorising and recalling.
- Evaluation: recall and recognition questions, such as objective tests.
- Associated with Herbart's steps of preparation, presentation, association, generalisation and application.
- Limitation: learning is often rote, quickly forgotten and not transferred.

## Understanding level
- Aim: to help learners grasp principles, relationships and meaning, and apply them.
- Teacher's role: explains, gives examples and non-examples, and links new ideas to what learners know.
- Learner's role: more active, asking questions and applying ideas.
- Evaluation: questions on explaining, comparing and applying.
- Associated with Morrison's mastery approach of exploration, presentation, assimilation, organisation and recitation.
- It depends on memory-level learning as a base.

## Reflective level
- Aim: to develop critical and creative thinking and problem-solving.
- Teacher's role: democratic; poses problems and creates an open climate.
- Learner's role: highly active, identifying problems, forming and testing hypotheses.
- Evaluation: open-ended essays, projects and problem-solving tasks.
- Associated with Hunt's model, which draws on Dewey's reflective thinking.
- It is the highest level and builds on memory and understanding.

## Use in college teaching
A teacher of psychology might first ensure students remember key terms, such as types of reinforcement schedules, then help them understand why each produces different response patterns, and finally ask them to design a token economy for a hostel and evaluate its ethics. Good teaching moves through all three levels, matches the level to learners' readiness, and uses assessment that rewards understanding and reflection, not only recall. Over-reliance on memory-level teaching, common in exam-oriented systems, limits independent thinking.`,
    keyPoints: ["Three levels in order", "Aims and roles at each level", "Herbart, Morrison and Hunt", "Evaluation suited to each level", "Levels build on each other", "Applied college example"],
    module: "net-paper1/1-2",
    ref: "Bigge 1976; Herbart; Morrison 1931; Hunt 1971",
  },
  {
    id: "gp-l01-002",
    subject: S,
    topic: "learner-characteristics",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on the characteristics of adult learners in higher education.",
    plan: ["Adult learning principles", "Characteristics", "Implications for teachers"],
    answer: `## Adult learning
Malcolm Knowles used the term andragogy for the art and science of helping adults learn, as distinct from pedagogy for children. College and university students are young adults or adults, so many of these principles apply.

## Characteristics
- Self-concept: adults see themselves as responsible for their own decisions and prefer self-directed learning.
- Experience: they bring rich life and work experience, which is a resource for learning.
- Readiness to learn: they are ready to learn what helps them with real roles and tasks.
- Problem-centred orientation: they prefer learning organised around problems rather than subjects.
- Motivation: internal motives, such as self-esteem and career growth, matter more than external pressure.
- Diversity: adult learners differ widely in age, background, language, prior schooling and responsibilities.

## Implications
Teachers should explain why topics matter, connect content to students' experience, use case studies, discussion and projects, give learners some choice, respect their time and responsibilities, and give timely, constructive feedback. First-generation and rural students may need extra support with academic language and skills.`,
    keyPoints: ["Andragogy and Knowles", "Self-direction and experience", "Problem-centred orientation", "Internal motivation", "Diversity of learners", "Teaching implications"],
    module: "net-paper1/1-2",
    ref: "Knowles 1980",
  },
  {
    id: "gp-l01-003",
    subject: S,
    topic: "evaluation-systems",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss formative, summative and continuous evaluation in higher education, including the choice-based credit system.",
    plan: ["Purpose of evaluation", "Formative and summative evaluation", "Continuous and comprehensive evaluation", "Choice-based credit system and grading", "Problems and good practice"],
    answer: `## Purpose
Evaluation is the systematic process of judging how far learning objectives have been achieved. It informs students, guides teaching, and supports decisions about grades, progression and certification.

## Formative evaluation
Formative evaluation takes place during teaching to improve learning. Examples include short quizzes, questioning in class, feedback on drafts and peer review. It is diagnostic and low-stakes, and research shows that good formative feedback is one of the most powerful influences on learning.

## Summative evaluation
Summative evaluation takes place at the end of a unit, semester or course to judge overall achievement, as in end-semester examinations. It is high-stakes and used for grading and certification.

## Continuous and comprehensive evaluation
Continuous evaluation spreads assessment through the term through assignments, tests, seminars, projects and attendance, rather than relying on a single final exam. Comprehensive evaluation covers both scholastic areas and non-scholastic areas such as skills, attitudes and values. Benefits include regular feedback, less exam anxiety and a fuller picture of the learner; risks include workload, inconsistency between teachers and possible bias.

## Choice-based credit system and grading
The University Grants Commission introduced the choice-based credit system to give students choice among core, elective and skill courses, and to allow credit transfer between institutions. Each course carries credits based on contact hours. Performance is reported as letter grades with grade points, and averaged as the Semester Grade Point Average and the Cumulative Grade Point Average. Grading reduces the false precision of raw marks and makes results more comparable. The National Education Policy 2020 and the Academic Bank of Credits extend these ideas, allowing multiple entry and exit.

## Problems and good practice
- Over-emphasis on rote recall in exams.
- Inconsistent internal assessment and grade inflation.
- Limited feedback to students.
Good practice includes aligning assessment with learning outcomes, using rubrics, mixing formative and summative methods, giving timely feedback, using varied tasks such as projects and presentations, and moderating marks for fairness.`,
    keyPoints: ["Purpose of evaluation", "Formative versus summative with examples", "Continuous and comprehensive evaluation", "CBCS credits and choice", "SGPA and CGPA", "Problems and good practice"],
    module: "net-paper1/1-2",
    ref: "UGC CBCS guidelines 2015; Black & Wiliam 1998; NEP 2020",
  },
  {
    id: "gp-l01-004",
    subject: S,
    topic: "blooms",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on Bloom's taxonomy of educational objectives and its revision.",
    plan: ["Original cognitive levels", "The revision", "Uses"],
    answer: `## The original taxonomy
Benjamin Bloom and colleagues classified educational objectives into cognitive, affective and psychomotor domains. The cognitive domain had six levels, from simple to complex: knowledge, comprehension, application, analysis, synthesis and evaluation.

## The revision
Anderson and Krathwohl revised the cognitive domain, using verbs and reordering the top: remember, understand, apply, analyse, evaluate and create. Creating, putting elements together to form something new, became the highest level. They also added a knowledge dimension: factual, conceptual, procedural and metacognitive knowledge.

## Uses
Teachers use the taxonomy to write clear learning outcomes, such as "students will be able to design an experiment", to plan activities and to set balanced question papers that test more than recall. For example, "Define reinforcement" tests remembering, "Explain why variable ratio schedules resist extinction" tests understanding, and "Design a token economy for a hostel" tests creating. The affective domain, with Krathwohl's levels from receiving to characterisation, and the psychomotor domain cover attitudes and skills.`,
    keyPoints: ["Three domains", "Six original levels in order", "Revised levels with create at top", "Knowledge dimension", "Use in outcomes and question papers", "Examples"],
    module: "net-paper1/1-2",
    ref: "Bloom 1956; Anderson & Krathwohl 2001",
  },
  {
    id: "gp-l01-005",
    subject: S,
    topic: "online-learning",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on online learning platforms in Indian higher education.",
    plan: ["Main platforms", "Advantages", "Challenges"],
    answer: `## Main platforms
- SWAYAM: the national platform for massive open online courses, offering courses from school to postgraduate level. Universities can allow students to earn a share of credits through approved SWAYAM courses.
- SWAYAM Prabha: a group of educational television channels broadcasting course content.
- National Digital Library of India: a repository of learning resources.
- e-PG Pathshala: content for postgraduate subjects.
- DIKSHA: a platform mainly for school teachers and learners.
Universities also use learning management systems such as Moodle for blended courses.

## Advantages
- Access for students in remote areas and working learners.
- Flexibility of pace and time.
- Courses by expert teachers from leading institutions.
- Credit transfer through the Academic Bank of Credits.

## Challenges
- The digital divide in devices, data and connectivity, especially for rural and poorer students.
- Low completion rates in open online courses.
- Limited interaction and feedback, and difficulty with practical and laboratory skills.
- Concerns about the integrity of online assessment.
Blended learning, combining online content with face-to-face interaction, often works best.`,
    keyPoints: ["SWAYAM and related platforms", "Credit transfer", "Access and flexibility", "Digital divide", "Completion and interaction problems", "Blended learning"],
    module: "net-paper1/1-2",
    ref: "Ministry of Education; UGC SWAYAM credit regulations 2021",
  },
  {
    id: "gp-l01-006",
    subject: S,
    topic: "research-types",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Classify research into its major types with examples. Distinguish fundamental, applied and action research.",
    plan: ["Meaning of research", "Classification by purpose", "Classification by approach and method", "Fundamental, applied and action research compared", "Choosing a type"],
    answer: `## Meaning
Research is a systematic, objective and critical investigation to discover new facts, test ideas or solve problems. It is marked by clear questions, careful method, evidence and openness to correction.

## Classification by purpose
- Fundamental or basic research seeks to extend knowledge and build theory, without immediate practical use. Example: studying how working memory works.
- Applied research seeks to solve practical problems using existing knowledge. Example: testing whether a reading programme improves literacy in government schools.
- Action research is carried out by practitioners to solve problems in their own setting, through cycles of planning, acting, observing and reflecting. Example: a teacher studying why students in her class do not complete assignments, trying a change and evaluating it.
- Evaluation research judges the effectiveness of programmes or policies.

## Classification by approach and method
- Quantitative research uses numerical data and statistics, as in surveys and experiments.
- Qualitative research explores meanings through interviews, observation and texts, as in ethnography and case studies.
- Mixed methods combine both.
- Descriptive research describes what exists, correlational research examines relationships, and experimental research tests cause and effect by manipulating variables with control.
- Historical research studies past events from records, and exploratory research investigates new topics to form hypotheses.
- Cross-sectional studies collect data at one time, and longitudinal studies follow people over time.

## Fundamental, applied and action research compared
| Feature | Fundamental | Applied | Action |
| Aim | Build theory | Solve practical problems | Improve one's own practice |
| Researcher | Specialist scholar | Researcher, often with users | Practitioner such as a teacher |
| Generalisation | Broad | Moderate | Limited to the setting |
| Rigour of control | High | Moderate | Flexible |
| Timeline | Often long | Medium | Short cycles |

## Choosing a type
The choice depends on the research question, available resources and the intended use of findings. In practice the types overlap: basic research often leads to applications, and applied findings raise new theoretical questions. Action research is especially useful for teachers in higher education to improve teaching, while its limited generalisability must be recognised.`,
    keyPoints: ["Definition of research", "Fundamental, applied and action research with examples", "Evaluation research", "Quantitative, qualitative and mixed methods", "Descriptive, correlational and experimental", "Comparison table", "Choice and overlap"],
    module: "net-paper1/1-3",
    ref: "Kothari 2004; Best & Kahn 2006",
  },
  {
    id: "gp-l01-007",
    subject: S,
    topic: "research-steps",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Describe the steps of the research process with an example.",
    plan: ["Overview", "Steps from problem to report", "Worked example", "Common mistakes"],
    answer: `## Overview
Research follows a broadly ordered process, though in practice researchers move back and forth between steps.

## Steps
1. Identifying and defining the problem: choosing a researchable, significant and feasible question.
2. Reviewing the literature: finding what is already known, gaps and suitable methods.
3. Formulating objectives and hypotheses: stating clear aims and, where suitable, testable predictions.
4. Research design: choosing the type of study, such as survey, experiment or case study, and planning controls.
5. Sampling: defining the population and choosing a sampling method and size.
6. Tools and data collection: selecting or developing reliable and valid instruments, such as questionnaires, tests or interview guides, piloting them and gathering data ethically.
7. Data analysis: coding and analysing data with suitable statistical or qualitative methods.
8. Interpretation: relating results to hypotheses and literature, and noting limitations.
9. Reporting: writing the report or thesis with proper referencing, and sharing findings.
Ethical review and informed consent run through the whole process.

## Worked example
A researcher in Jaipur notices that many first-year students drop out.
- Problem: What factors predict first-year dropout in government colleges?
- Literature: studies point to financial stress, poor academic preparation and low belonging.
- Hypothesis: students with lower sense of belonging are more likely to drop out, after controlling for income.
- Design: a longitudinal survey from admission to the end of the first year.
- Sample: stratified random sample of 600 students from five colleges.
- Tools: a belonging scale, income questions and academic records, piloted with 30 students.
- Analysis: logistic regression predicting dropout.
- Interpretation: findings compared with earlier research, noting that self-report and attrition may bias results.
- Report: a paper and a summary for college principals with recommendations such as mentoring.

## Common mistakes
- Questions that are too broad or not researchable.
- Superficial literature review.
- Choosing tools without checking reliability and validity.
- Convenience samples used to make broad claims.
- Confusing correlation with causation.
- Plagiarism and weak referencing.`,
    keyPoints: ["Problem identification", "Literature review", "Hypotheses", "Design and sampling", "Tools and data collection", "Analysis and interpretation", "Reporting and ethics", "Worked example"],
    module: "net-paper1/1-3",
    ref: "Kothari 2004; Creswell 2014",
  },
  {
    id: "gp-l01-008",
    subject: S,
    topic: "research-ethics",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on research ethics and plagiarism.",
    plan: ["Ethical principles", "Plagiarism and misconduct", "Rules in India"],
    answer: `## Ethical principles
Research with people must respect their autonomy, protect them from harm and treat them fairly. Key practices include informed and voluntary consent, the right to withdraw, confidentiality and anonymity, minimising risk, honest reporting, approval by an ethics committee and extra protection for vulnerable groups such as children.

## Plagiarism and misconduct
Plagiarism is presenting someone else's words, ideas or data as one's own without acknowledgement. It includes copying text, paraphrasing without citation and reusing one's own published work without disclosure. Other forms of misconduct are fabrication (making up data), falsification (manipulating data or results) and improper authorship.

## Rules in India
The University Grants Commission's regulations on academic integrity require institutions to check theses and papers with similarity-detection software and set graded penalties depending on the level of similarity, from revision to withdrawal of degrees or action against staff. Researchers avoid plagiarism by quoting and citing sources, paraphrasing properly and keeping careful notes. Biomedical and health research also follows national ethical guidelines from the Indian Council of Medical Research.`,
    keyPoints: ["Consent, confidentiality and harm", "Ethics committee approval", "Definition of plagiarism", "Fabrication and falsification", "UGC integrity regulations", "How to avoid plagiarism"],
    module: "net-paper1/1-3",
    ref: "UGC Promotion of Academic Integrity Regulations 2018; ICMR guidelines 2017",
  },
  {
    id: "gp-l01-009",
    subject: S,
    topic: "hypothesis",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "What is a hypothesis? Describe its types and the characteristics of a good hypothesis.",
    plan: ["Definition", "Types", "Characteristics"],
    answer: `## Definition
A hypothesis is a tentative, testable statement about the relationship between two or more variables, derived from theory, previous research or observation. It guides the design of a study and is tested against data.

## Types
- Null hypothesis: states no relationship or difference, such as "There is no difference in exam anxiety between hostel and day students".
- Alternative or research hypothesis: states that a relationship or difference exists.
- Directional hypothesis: predicts the direction, such as "Hostel students have higher exam anxiety".
- Non-directional hypothesis: predicts a difference without stating its direction.
- Descriptive, relational and causal hypotheses describe, relate or explain variables.
Statistical tests evaluate the null hypothesis; researchers either reject it or fail to reject it, and never prove it.

## Characteristics of a good hypothesis
- Clear, precise and stated in simple terms.
- Testable, with variables that can be measured.
- Related to existing theory and evidence.
- Limited in scope and specific.
- Consistent with known facts.
- Able to be supported or refuted by data.`,
    keyPoints: ["Definition", "Null and alternative", "Directional and non-directional", "Fail to reject, never prove", "Testability and clarity"],
    module: "net-paper1/1-3",
    ref: "Kerlinger 1986",
  },
  {
    id: "gp-l01-010",
    subject: S,
    topic: "sampling",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Explain probability and non-probability sampling methods with examples. What factors affect sample size?",
    plan: ["Population and sample", "Probability methods", "Non-probability methods", "Sampling errors", "Sample size"],
    answer: `## Population and sample
A population is the entire group a researcher wants to study, and a sample is the subset actually studied. A sampling frame is the list from which the sample is drawn. Good sampling allows conclusions about the population from a manageable group.

## Probability sampling
Every member has a known, non-zero chance of selection, which allows estimation of sampling error.
- Simple random sampling: each member has an equal chance, for example by lottery or random numbers from a list of all students.
- Systematic sampling: choosing every kth member after a random start, such as every tenth name on a register.
- Stratified sampling: dividing the population into strata, such as urban and rural colleges, and sampling randomly within each, which ensures representation.
- Cluster sampling: randomly selecting whole groups, such as villages or schools, useful when lists of individuals are not available.
- Multistage sampling: combining methods in stages, as in large national surveys that select districts, then villages, then households.

## Non-probability sampling
Selection is not random, so generalisation is limited.
- Convenience sampling: using whoever is available, such as students in one's own class.
- Purposive or judgemental sampling: choosing people who fit the study's purpose, such as expert teachers.
- Quota sampling: filling set numbers in categories without random selection.
- Snowball sampling: participants refer others, useful for hidden groups such as people who use drugs.
Qualitative research often uses purposive sampling until data saturation.

## Sampling errors
Sampling error is the chance difference between sample and population, which falls as sample size rises. Non-sampling errors, such as poor frames, non-response and measurement errors, can bias results regardless of size.

## Sample size
Sample size depends on:
- The variability in the population.
- The precision or margin of error required.
- The confidence level, such as 95 percent.
- The expected effect size and desired power in hypothesis testing.
- The number of subgroups to be analysed.
- Time, cost and expected non-response.
Power analysis is used to estimate the sample needed to detect an effect of a given size.`,
    keyPoints: ["Population, sample and frame", "Five probability methods with examples", "Four non-probability methods", "Generalisation limits", "Sampling and non-sampling errors", "Factors affecting sample size and power analysis"],
    module: "net-paper1/1-3",
    ref: "Kothari 2004; Cochran 1977",
  },
  {
    id: "gp-l01-011",
    subject: S,
    topic: "communication-barriers",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Explain the process and types of communication. Discuss barriers to effective communication and ways to overcome them.",
    plan: ["Definition and model", "Types", "Barriers", "Overcoming barriers", "Classroom example"],
    answer: `## Definition and process
Communication is the process of sharing information, ideas and feelings between a sender and a receiver to create shared understanding. The Shannon and Weaver model describes a sender who encodes a message and sends it through a channel to a receiver who decodes it, with noise interfering. Later models added feedback and context, showing communication as a two-way, continuous process.

## Types
- Verbal: spoken and written words.
- Non-verbal: facial expression, eye contact, gestures, posture, tone of voice, use of space and time.
- Formal and informal: official channels versus the grapevine.
- Upward, downward and horizontal: in organisations, between levels and among peers.
- Intrapersonal, interpersonal, group and mass communication.
- Synchronous and asynchronous, as in live classes versus recorded lectures.

## Barriers
- Physical: noise, distance, poor acoustics, weak internet.
- Semantic and language: jargon, unfamiliar words, translation problems, different meanings of the same word.
- Psychological: anxiety, prejudice, closed-mindedness, selective perception and information overload.
- Cultural: different norms for eye contact, politeness and hierarchy.
- Organisational: rigid hierarchy, too many levels, unclear roles.
- Personal: poor listening, lack of interest, emotional state.

## Overcoming barriers
- Know the audience and use simple, clear language.
- Use more than one channel, such as speech supported by visuals.
- Seek and give feedback, for example by asking questions to check understanding.
- Practise active listening: attention, paraphrasing and empathy.
- Manage the physical setting and technology.
- Respect cultural differences and avoid stereotypes.
- Keep messages concise and well organised.

## Classroom example
A teacher lecturing in fast English to first-generation students from Hindi-medium schools in a noisy hall faces language, physical and psychological barriers. She can speak more slowly, use bilingual key terms, provide slides and handouts, use a microphone, invite questions and check understanding with short tasks, creating a classroom climate where students feel safe to ask. Simple checks, such as asking two students to summarise the main point in their own words, show quickly whether the message has been received as intended.`,
    keyPoints: ["Definition and sender-receiver model", "Feedback and noise", "Verbal and non-verbal", "Directions of communication", "At least five types of barriers", "Strategies including active listening", "Classroom example"],
    module: "net-paper1/1-5",
    ref: "Shannon & Weaver 1949; Berlo 1960",
  },
  {
    id: "gp-l01-012",
    subject: S,
    topic: "classroom-communication",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on effective classroom communication.",
    plan: ["Features", "Teacher behaviours", "Analysis of classroom talk"],
    answer: `## Features
Effective classroom communication is two-way, clear, purposeful and respectful. It creates a climate in which students feel safe to ask questions, share ideas and make mistakes.

## Teacher behaviours
- Clear explanations with examples and structure.
- Varied questioning, including open questions that require thinking, with enough wait time.
- Active listening and building on students' answers.
- Positive non-verbal cues: eye contact, movement around the room, an encouraging tone.
- Use of teaching aids and technology to support understanding.
- Timely, specific feedback.
- Inclusive language that respects diversity of gender, caste, language and ability.

## Analysis of classroom talk
Ned Flanders developed the Interaction Analysis Categories System, which codes classroom talk every three seconds into categories of teacher talk (indirect, such as accepting feelings, praising and asking questions, and direct, such as lecturing, giving directions and criticising), student talk and silence or confusion. It helps teachers see whether they dominate talk and encourages more indirect, student-centred interaction.`,
    keyPoints: ["Two-way, clear, respectful", "Questioning and wait time", "Non-verbal cues", "Feedback and inclusion", "Flanders interaction analysis"],
    module: "net-paper1/1-5",
    ref: "Flanders 1970",
  },
  {
    id: "gp-l01-013",
    subject: S,
    topic: "syllogism-reasoning",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester"],
    question: "Distinguish deductive and inductive reasoning. Explain categorical syllogisms and common fallacies with examples.",
    plan: ["Deduction and induction", "Categorical propositions and syllogisms", "Rules of validity", "Formal and informal fallacies"],
    answer: `## Deduction and induction
- Deductive reasoning moves from premises to a conclusion that follows necessarily. If the premises are true and the form is valid, the conclusion must be true. Example: All mammals are warm-blooded; whales are mammals; so whales are warm-blooded.
- Inductive reasoning moves from particular observations to general conclusions that are probable, not certain. Example: Every crow I have seen is black, so all crows are probably black.
A deductive argument is valid or invalid, and sound if it is valid with true premises. An inductive argument is strong or weak.

## Categorical propositions
There are four standard forms:
- A: All S are P (universal affirmative).
- E: No S are P (universal negative).
- I: Some S are P (particular affirmative).
- O: Some S are not P (particular negative).
The square of opposition shows their relations: A and O are contradictories, as are E and I; A and E are contraries; I and O are subcontraries.

## Syllogisms
A categorical syllogism has two premises and a conclusion, with three terms: the major term (predicate of the conclusion), the minor term (subject of the conclusion) and the middle term, which appears in both premises but not the conclusion.
Example: All teachers are graduates (major premise); some writers are teachers (minor premise); so some writers are graduates.

## Rules of validity
- The middle term must be distributed at least once.
- A term distributed in the conclusion must be distributed in its premise.
- Two negative premises yield no conclusion.
- A negative premise requires a negative conclusion.
- Two particular premises yield no conclusion.
Venn diagrams are a practical way to test validity.

## Fallacies
- Undistributed middle: All cats are animals; all dogs are animals; so all dogs are cats.
- Illicit major or minor: distributing a term in the conclusion that was not distributed in a premise.
- Informal fallacies include ad hominem (attacking the person), straw man (misrepresenting an argument), appeal to authority outside expertise, hasty generalisation, false cause (post hoc), circular reasoning, false dilemma and slippery slope.
Recognising fallacies helps in evaluating arguments in media, politics and research.`,
    keyPoints: ["Deduction versus induction", "Validity and soundness", "A, E, I, O propositions", "Square of opposition", "Three terms of a syllogism", "Rules of validity", "Formal and informal fallacies with examples"],
    module: "net-paper1/2-2",
    ref: "Copi & Cohen 2010",
  },
  {
    id: "gp-l01-014",
    subject: S,
    topic: "indian-logic",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester"],
    question: "Explain the pramanas of Indian logic, with special reference to anumana in the Nyaya system.",
    plan: ["Meaning of pramana", "The pramanas and which schools accept them", "Anumana and its five-membered argument", "Hetvabhasa and comparison with Western logic"],
    answer: `## Pramana
In Indian philosophy, a pramana is a valid means of knowledge. Schools differ in how many they accept.

## The pramanas
- Pratyaksha (perception): direct knowledge through the senses. Accepted by all schools; the Charvakas accept only this.
- Anumana (inference): knowledge of the unseen from what is seen, through a known invariable relation.
- Upamana (comparison): knowing an object through its similarity to a known one, as when someone told that a gavaya resembles a cow recognises it in the forest.
- Shabda (verbal testimony): knowledge from reliable sources or scripture.
- Arthapatti (postulation): assuming a fact to explain another, as in "Devadatta is fat but does not eat by day, so he must eat at night".
- Anupalabdhi (non-perception): knowing absence, such as knowing there is no pot on the table.
Buddhists and Vaisheshikas accept perception and inference; Samkhya and Yoga add testimony; Nyaya adds comparison, making four; Prabhakara Mimamsa accepts five; Bhatta Mimamsa and Advaita Vedanta accept all six.

## Anumana in Nyaya
Inference depends on vyapti, the invariable concomitance between the reason (hetu) and what is to be proved (sadhya), such as between smoke and fire. Nyaya presents inference for others in five steps:
1. Pratijna (proposition): The hill has fire.
2. Hetu (reason): Because it has smoke.
3. Udaharana (example): Wherever there is smoke there is fire, as in a kitchen.
4. Upanaya (application): This hill has smoke, which is always accompanied by fire.
5. Nigamana (conclusion): Therefore the hill has fire.
The terms are the paksha (the subject, the hill), the sadhya (fire) and the hetu (smoke).

## Fallacies and comparison
Fallacious reasons are called hetvabhasa, such as the irregular reason (savyabhichara), the contradictory reason (viruddha) and the unproved reason (asiddha). Unlike the Aristotelian syllogism, the Nyaya argument includes an example and is both deductive and inductive, since vyapti is established by observation. Buddhist logicians such as Dignaga and Dharmakirti shortened the argument to three members.`,
    keyPoints: ["Meaning of pramana", "Six pramanas", "Which schools accept which", "Vyapti", "Five-membered argument with smoke and fire", "Paksha, sadhya and hetu", "Hetvabhasa", "Comparison with Western syllogism"],
    module: "net-paper1/2-3",
    ref: "Chatterjee & Datta 1939; Matilal 1985",
  },
  {
    id: "gp-l01-015",
    subject: S,
    topic: "data-types",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on types of data and ways of presenting data.",
    plan: ["Types of data", "Levels of measurement", "Presentation"],
    answer: `## Types of data
- Primary data are collected first-hand by the researcher through surveys, experiments or interviews; secondary data come from existing sources such as the Census or published reports.
- Quantitative data are numerical, and qualitative data are descriptive, such as interview texts.
- Cross-sectional data are collected at one time, time-series data over time, and panel data follow the same units over time.
- Discrete data take separate values, such as number of students, and continuous data can take any value in a range, such as height.

## Levels of measurement
Nominal (categories, such as religion), ordinal (ranks, such as class position), interval (equal intervals without a true zero, such as temperature in Celsius) and ratio (with a true zero, such as income).

## Presentation
- Tables organise data in rows and columns.
- Bar charts compare categories, and histograms show frequency distributions of continuous data.
- Pie charts show parts of a whole.
- Line graphs show trends over time.
- Scatter plots show relationships between two variables.
Good presentation uses clear titles, labelled axes and units, and avoids misleading scales.`,
    keyPoints: ["Primary and secondary", "Quantitative and qualitative", "Cross-sectional, time series and panel", "Four levels of measurement", "Choice of chart for purpose"],
    module: "net-paper1/2-4",
    ref: "Gupta 2014",
  },
  {
    id: "gp-l01-016",
    subject: S,
    topic: "ict-governance",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on ICT and digital initiatives in governance and education in India.",
    plan: ["ICT meaning", "Key initiatives", "Concerns"],
    answer: `## ICT
Information and communication technology includes computers, the internet, mobile phones, software and networks used to create, store, share and use information.

## Key initiatives
- Digital India, launched in 2015, aims to provide digital infrastructure, services on demand and digital literacy.
- Aadhaar provides a unique identity linked to biometrics, used for direct benefit transfers.
- DigiLocker stores official documents such as mark sheets and certificates digitally.
- UPI enables instant digital payments.
- In education, SWAYAM, the National Digital Library and the Academic Bank of Credits support online learning and credit transfer.
- e-governance portals such as the National Scholarship Portal deliver services online.

## Concerns
- The digital divide between urban and rural areas and across gender and income.
- Cybersecurity threats such as phishing and malware.
- Data privacy; the Digital Personal Data Protection Act 2023 sets rules for processing personal data.
- Dependence on connectivity and digital literacy.`,
    keyPoints: ["Definition of ICT", "Digital India", "DigiLocker and Aadhaar", "Education platforms", "Digital divide", "Privacy and data protection law"],
    module: "net-paper1/3-1",
    ref: "Digital India programme; DPDP Act 2023",
  },
  {
    id: "gp-l01-017",
    subject: S,
    topic: "climate-change",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss the causes and effects of climate change and the major international agreements to address it, with India's commitments.",
    plan: ["Greenhouse effect and causes", "Effects including on India", "International agreements", "India's actions", "Psychological and social dimensions"],
    answer: `## Causes
The greenhouse effect is natural: gases such as carbon dioxide, methane and nitrous oxide trap heat in the atmosphere. Human activities since the industrial revolution, mainly burning fossil fuels, deforestation, agriculture and industry, have greatly increased these gases, raising global average temperatures by more than 1 degree Celsius compared with pre-industrial times.

## Effects
- More frequent and intense heatwaves, droughts, floods and cyclones.
- Melting glaciers and polar ice, and sea-level rise threatening coastal cities.
- Changes in monsoon patterns affecting agriculture and food security.
- Loss of biodiversity and damage to coral reefs.
- Health effects: heat stress, vector-borne diseases and air pollution.
India is highly vulnerable, with Himalayan glacier retreat, coastal risks in places such as the Sundarbans and Mumbai, and heavy dependence on monsoon agriculture.

## International agreements
- The United Nations Framework Convention on Climate Change, adopted at the Rio Earth Summit in 1992, set the principle of common but differentiated responsibilities.
- The Kyoto Protocol of 1997 set binding emission targets for developed countries.
- The Paris Agreement of 2015 aims to keep warming well below 2 degrees Celsius and to pursue 1.5 degrees, with every country submitting nationally determined contributions.
- The Intergovernmental Panel on Climate Change assesses the science.
- Later conferences of the parties, such as at Glasgow, set further goals, including a fund for loss and damage agreed at Sharm el-Sheikh.

## India's actions
India's updated commitments include reducing the emissions intensity of its GDP by 45 percent from 2005 levels and achieving about half of its installed electric power capacity from non-fossil sources by 2030, and reaching net zero emissions by 2070. The National Action Plan on Climate Change includes missions on solar energy, energy efficiency, sustainable habitat, water and the Himalayan ecosystem. India co-founded the International Solar Alliance and promotes Mission LiFE, Lifestyle for Environment.

## Psychological and social dimensions
Climate change also affects mental health through disasters and displacement, and many young people report climate anxiety. Behaviour change, such as energy saving, depends on beliefs, norms and convenience, so psychology contributes to communication and policy design.`,
    keyPoints: ["Greenhouse gases and human causes", "Physical and health effects", "Vulnerability of India", "UNFCCC, Kyoto and Paris", "Common but differentiated responsibilities", "India's 2030 and 2070 goals", "Psychological dimensions"],
    module: "net-paper1/3-2",
    ref: "IPCC AR6 2021; UNFCCC; India updated NDC 2022",
  },
  {
    id: "gp-l01-018",
    subject: S,
    topic: "sdgs",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on the Sustainable Development Goals.",
    plan: ["Origin", "The goals", "India and monitoring"],
    answer: `## Origin
The Sustainable Development Goals were adopted by all United Nations member states in 2015 as part of the 2030 Agenda for Sustainable Development. They replaced the eight Millennium Development Goals, which ran from 2000 to 2015, and apply to all countries, not only developing ones.

## The goals
There are 17 goals with 169 targets. They include ending poverty and hunger, good health and wellbeing, quality education, gender equality, clean water and sanitation, affordable clean energy, decent work, industry and innovation, reduced inequalities, sustainable cities, responsible consumption, climate action, life below water, life on land, peace and justice, and partnerships for the goals. Goal 3 includes promoting mental health and wellbeing, and Goal 4 includes inclusive, quality education for all. The guiding principle is to leave no one behind.

## India and monitoring
NITI Aayog coordinates India's efforts and publishes an SDG India Index ranking states on progress. Schemes such as Swachh Bharat, Ayushman Bharat and the Jal Jeevan Mission link to specific goals. Progress worldwide has been slowed by the pandemic, conflict and climate change.`,
    keyPoints: ["Adopted in 2015 with 2030 Agenda", "Replaced MDGs", "17 goals and 169 targets", "Examples including health and education", "Leave no one behind", "NITI Aayog and SDG India Index"],
    module: "net-paper1/3-2",
    ref: "UN 2030 Agenda; NITI Aayog SDG India Index",
  },
  {
    id: "gp-l01-019",
    subject: S,
    topic: "nep-2020",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss the key features of the National Education Policy 2020 for higher education and the challenges in implementing it.",
    plan: ["Background", "Structural reforms", "Curriculum and assessment", "Regulation, research and access", "Challenges"],
    answer: `## Background
The National Education Policy 2020 replaced the policy of 1986, modified in 1992. It was based on the report of a committee chaired by K. Kasturirangan and aims at holistic, flexible and multidisciplinary education.

## Structural reforms
- Raising the gross enrolment ratio in higher education to 50 percent by 2035.
- Moving towards large multidisciplinary universities and colleges, and phasing out the system of affiliated colleges over time, with colleges becoming degree-granting autonomous institutions.
- Undergraduate degrees of three or four years with multiple entry and exit points: a certificate after one year, a diploma after two, a degree after three and a degree with research after four.
- The Academic Bank of Credits to store and transfer credits.
- Discontinuing the MPhil programme.

## Curriculum and assessment
- Flexible choice of subjects across arts, sciences and vocational fields.
- Emphasis on critical thinking, creativity, values and skills rather than rote learning.
- Continuous and competency-based assessment.
- Promotion of Indian languages and knowledge systems, and mother tongue instruction, especially in schools.
- Integration of vocational education and internships.

## Regulation, research and access
- A single overarching regulator, the Higher Education Commission of India, with separate verticals for regulation, accreditation, funding and academic standards.
- A National Research Foundation to fund and promote research.
- Greater use of online and digital education.
- Special Education Zones and a Gender Inclusion Fund for under-represented groups.
- Increasing public investment in education towards 6 percent of GDP.
- Internationalisation, including allowing leading foreign universities to set up campuses.

## Challenges
- Funding: public spending on education remains well below 6 percent of GDP.
- Faculty shortages and the need for large-scale teacher training.
- Infrastructure and the digital divide.
- Coordination between central and state governments, since education is on the concurrent list.
- Ensuring that multiple exit options do not increase dropout and that flexibility does not dilute quality.
- Language transitions and availability of textbooks in Indian languages.
Successful implementation will depend on adequate funding, institutional autonomy with accountability, and attention to equity.`,
    keyPoints: ["Replaced 1986 policy", "GER target of 50 percent by 2035", "Multiple entry and exit", "Academic Bank of Credits", "Holistic, multidisciplinary curriculum", "HECI and National Research Foundation", "At least three implementation challenges"],
    module: "net-paper1/3-3",
    ref: "NEP 2020, Ministry of Education",
  },
  {
    id: "gp-l01-020",
    subject: S,
    topic: "regulators",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on the main regulatory and quality assurance bodies in Indian higher education.",
    plan: ["Regulators", "Accreditation and ranking", "Reform plans"],
    answer: `## Regulators
- University Grants Commission: set up in 1953 and made statutory by an Act of Parliament in 1956. It coordinates and maintains standards in universities and gives grants.
- All India Council for Technical Education: regulates technical education such as engineering and management.
- National Council for Teacher Education: regulates teacher education programmes.
- Professional councils such as the National Medical Commission, the Bar Council of India and the Rehabilitation Council of India, which regulates training of rehabilitation professionals including clinical psychologists.

## Accreditation and ranking
- National Assessment and Accreditation Council: set up by the UGC in 1994 to assess and accredit institutions using criteria such as curriculum, teaching, research, infrastructure and governance, awarding grades.
- National Board of Accreditation: accredits technical programmes.
- National Institutional Ranking Framework: launched in 2015 by the Ministry of Human Resource Development, now the Ministry of Education to rank institutions on teaching, learning and resources; research and professional practice; graduation outcomes; outreach and inclusivity; and perception.

## Reform plans
The National Education Policy 2020 proposes a single Higher Education Commission of India with separate verticals for regulation, accreditation, funding and academic standards, to reduce overlapping regulation.`,
    keyPoints: ["UGC history and role", "AICTE and NCTE", "Professional councils including RCI", "NAAC accreditation", "NIRF parameters", "Proposed HECI"],
    module: "net-paper1/3-4",
    ref: "UGC Act 1956; NAAC; NIRF 2015; NEP 2020",
  },
];
