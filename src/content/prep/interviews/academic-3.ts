import type { InterviewQuestion } from "@/lib/prep/types";
import { ivkit } from "../qb5-kit";

/** Academic interview items, part 3: Indian psychology, work and health, medicines, history, counselling, statistics and perception. */
const iv = ivkit("academic", ["mcp-entrance", "ma-semester"]);

export const ACADEMIC_3: InterviewQuestion[] = [
  iv("iv-acad-063", 2,
    "What does Indian thought say about states of consciousness? Explain the four states described in the Mandukya Upanishad.",
    [
      "How does turiya differ from the other three states?",
      "How does this compare with modern accounts of sleep and dreaming?",
      "Can such ideas be studied scientifically?",
    ],
    "The Mandukya Upanishad describes consciousness through four states. The first is jagrat, the waking state, in which awareness is turned outward to objects through the senses. The second is svapna, the dream state, in which awareness is turned inward and the mind builds its own world from memory and desire. The third is sushupti, deep dreamless sleep, in which there is no object, no desire and no dream, and which the text calls a state of rest close to bliss. The fourth is turiya, which simply means 'the fourth'. It is not a fourth state in the same sense, but the pure awareness that is present through all three and is not changed by them. The text links the sounds of Om to these: A to waking, U to dreaming, M to deep sleep, and the silence after it to turiya. For psychology, the useful point is that consciousness is treated as layered and separate from its contents. Waking, dreaming and deep sleep map loosely onto modern waking, REM and slow-wave sleep. Meditation traditions built on these ideas, and research on meditation now studies attention, self-awareness and brain activity in practitioners. I would present this as a rich model from Indian thought, while being careful not to claim that research has proven turiya.",
    [
      "Jagrat, svapna, sushupti and turiya, each with its features",
      "Turiya as underlying awareness rather than another state",
      "Consciousness as separate from its contents",
      "A careful link to sleep stages or meditation research",
      "Clear line between the philosophical model and evidence",
    ],
    [
      "Confusing the four states or naming the wrong text",
      "Claiming science has proven spiritual states",
      "Dismissing Indian thought as unscientific without engaging with it",
    ],
    { module: "foundations" }),

  iv("iv-acad-064", 2,
    "What are the three gunas, and how have Indian psychologists used them to study personality?",
    [
      "Where are the gunas described in classical texts?",
      "How do the gunas compare with the Big Five?",
      "What are the risks of using guna ideas in practice?",
    ],
    "The gunas come from Samkhya philosophy and are developed in the Bhagavad Gita. They are three qualities present in all of nature, and in every person in different proportions. Sattva is clarity, calm, balance and goodness. Rajas is activity, passion, desire and restlessness. Tamas is dullness, inertia, confusion and heaviness. The Gita describes how each guna shows in food, work, charity and understanding, and it says the balance can change, so a person is not fixed in one type. Indian psychologists have turned this into a dimensional model of personality. Indian scales such as the Mysore Triguna Scale measure the three gunas, and the Vedic Personality Inventory, developed in the United States, is also widely cited. Studies usually find that sattva goes with better wellbeing, healthier habits and lower distress, while rajas and tamas go with more stress and poorer health. Some overlap with the Big Five has been found, for example sattva with conscientiousness and lower neuroticism, which raises the question of how much is new. Problems include social desirability, since sattva sounds virtuous, and samples that are often small. In practice I would use the gunas as a culturally familiar language that many clients understand, for example in talking about lifestyle and routine, but I would never use them to label or rank people or groups.",
    [
      "Samkhya and Gita origin",
      "Clear meaning of sattva, rajas and tamas",
      "All three present in everyone, in a changing balance",
      "Measurement and main research findings",
      "Limits: overlap with the Big Five, social desirability, misuse",
    ],
    [
      "Treating the gunas as fixed types that sort people",
      "Using them to rank castes or communities",
      "No mention of evidence or its limits",
    ],
    { module: "foundations" }),

  iv("iv-acad-065", 3,
    "What is J. S. Neki's guru-chela model of therapy, and what does it suggest about adapting psychotherapy to India?",
    [
      "Is dependency on the therapist always harmful?",
      "How would you adapt CBT for a family-oriented client from a small town?",
      "What ethical risks does a guru-like role carry?",
    ],
    "J. S. Neki, an Indian psychiatrist, argued that the guru and disciple relationship offers a model for therapy in India. Western therapy often prizes early independence and a neutral therapist. Neki noted that many Indian clients expect a more active, caring and directive helper, and that some dependency is culturally accepted. In his model, the therapist, like a guru, first accepts the client's dependence, guides and teaches, and then gradually helps the client grow towards self-reliance. Other Indian writers made similar observations: clients often expect advice, involve the family in decisions, and bring spiritual meanings to their distress. Today this supports cultural adaptation of evidence-based therapy rather than a separate method. For example, in CBT I might be more structured and explain more, involve family members with the client's consent, use local metaphors and religious ideas the client values, and frame homework within family routines. The risks are real. A guru-like role creates a large power gap, can slip into giving orders, can blur boundaries, and can weaken informed consent and the client's autonomy. So I would use the warmth and guidance the model describes while keeping clear boundaries, shared goals, and a steady aim of the client's independence.",
    [
      "Neki's guru and disciple relationship as a model",
      "Acceptance of dependency, then growth to self-reliance",
      "Cultural expectations: directive help, family, spirituality",
      "Cultural adaptation of evidence-based therapy as the modern route",
      "Risks of power, boundaries and autonomy",
    ],
    [
      "Saying therapists in India should simply give orders",
      "Claiming Western therapy cannot work in India at all",
      "Ignoring ethics, consent and boundaries",
    ],
    { module: "therapies" }),

  iv("iv-acad-066", 2,
    "Compare transactional and transformational leadership. Which works better?",
    [
      "What is the augmentation effect?",
      "What is the nurturant-task leader?",
      "How would you apply these ideas when leading a team on a hospital ward?",
    ],
    "Burns first contrasted these styles, and Bass developed them into the full range model. Transactional leadership is an exchange: the leader sets goals and gives rewards for meeting them, called contingent reward, and corrects mistakes, either by watching closely for errors, which is active management by exception, or by stepping in only when things go wrong, which is passive. Transformational leadership goes beyond exchange and has four parts: idealised influence, where the leader is a trusted role model; inspirational motivation, a shared vision; intellectual stimulation, encouraging people to question and innovate; and individualised consideration, attention to each person's needs and growth. Laissez-faire leadership, avoiding decisions, sits at the bottom of the range. Research, much of it using the Multifactor Leadership Questionnaire, links transformational leadership with higher satisfaction, motivation and performance. Contingent reward also works well, and the two are not opposites. The augmentation effect means transformational leadership adds to what transactional leadership achieves. In India, Sinha described the nurturant-task leader, who is warm and caring but expects hard work, and who moves towards a more participative style as juniors mature. On a ward I would set clear expectations and fair recognition, and also explain the purpose of our work and help each trainee grow.",
    [
      "Transactional parts: contingent reward and management by exception",
      "The four parts of transformational leadership",
      "Laissez-faire as a third style",
      "Evidence and the augmentation effect",
      "An Indian model or a practical application",
    ],
    [
      "Calling transactional leadership simply bad",
      "Mixing up the four parts of transformational leadership",
      "Giving no evidence",
    ],
    { module: "applied" }),

  iv("iv-acad-067", 2,
    "What is burnout? How is it different from depression, and why does it matter for clinical psychologists?",
    [
      "How does ICD-11 treat burnout?",
      "What is compassion fatigue?",
      "What would you do if a colleague seemed burnt out?",
    ],
    "Christina Maslach describes burnout as a response to long-term stress at work with three parts: emotional exhaustion, depersonalisation or cynicism towards the people one serves or the job, and a reduced sense of professional efficacy. The Maslach Burnout Inventory measures these. ICD-11 lists burnout as an occupational phenomenon in the chapter on factors influencing health status, not as a mental disorder, and limits it to the work context. Depression is different because it is pervasive. Low mood, loss of interest and hopelessness spread across all of life, while classic burnout is tied to work. In practice the two overlap a great deal, and exhaustion scores correlate strongly with depressive symptoms, so a person who seems burnt out should still be assessed for depression and asked about suicidal thoughts. Maslach and Leiter linked burnout to mismatches in six areas of work: workload, control, reward, community, fairness and values. So organisational change matters as much as individual coping. Clinical psychologists are at risk because of heavy caseloads, exposure to trauma and suicide, and emotional labour. Related ideas are compassion fatigue and secondary traumatic stress. Protection includes supervision, peer support, realistic caseloads, boundaries, rest, and personal therapy where needed.",
    [
      "Maslach's three parts and how they are measured",
      "ICD-11 status as an occupational phenomenon, not a disorder",
      "Work-specific burnout versus pervasive depression, with overlap",
      "Screening for depression and suicide risk",
      "Organisational causes and protection for psychologists",
    ],
    [
      "Calling burnout an ICD-11 mental disorder",
      "Treating burnout as only a personal weakness",
      "Missing depression or suicide risk",
    ],
    { module: "applied" }),

  iv("iv-acad-068", 3,
    "A client taking an SSRI for depression says she feels better and wants to stop the tablets. What do you know about SSRIs, and how would you respond?",
    [
      "Why does the antidepressant effect take weeks when reuptake is blocked within hours?",
      "What are discontinuation symptoms, and which SSRI is most known for them?",
      "What warning applies to young people starting antidepressants?",
    ],
    "SSRIs such as fluoxetine, sertraline and escitalopram block the serotonin transporter, so serotonin stays longer in the synapse. Reuptake is blocked within hours, but mood usually starts to improve only after two to four weeks, with fuller benefit over six to eight weeks, which suggests slower changes in receptors and neural plasticity. Common side effects include nausea, headache, sleep changes, sexual problems, and early restlessness or anxiety. In children, adolescents and young adults, antidepressants carry a warning about increased suicidal thinking in the first weeks, so monitoring matters. Guidelines usually advise continuing for at least six months after recovery from a first episode, and longer after repeated episodes, because stopping early raises relapse risk. Stopping suddenly can cause discontinuation symptoms such as dizziness, irritability, flu-like feelings, sleep disturbance and electric-shock sensations, most often with short half-life drugs such as paroxetine. My response: I would never advise her to stop, reduce or change her medicine, because that is the prescriber's decision. I would acknowledge her progress, explore why she wants to stop, for example side effects, cost or stigma, and encourage her to discuss it with her psychiatrist soon. With her consent I would share my observations with the prescriber, and in therapy we would build a relapse prevention plan.",
    [
      "Mechanism and the delay in clinical effect",
      "Common side effects and the warning for young people",
      "Continuation after recovery and relapse risk",
      "Discontinuation symptoms on stopping suddenly",
      "Psychologist's role: no change to medicine, explore reasons, refer to prescriber",
    ],
    [
      "Advising the client to stop, taper or change the dose",
      "Saying SSRIs work from the first day",
      "Dismissing her wish without exploring it",
    ],
    { module: "antidepressants" }),

  iv("iv-acad-069", 3,
    "What side effects of antipsychotic medicines should a clinical psychologist be able to recognise, and why?",
    [
      "How can akathisia be mistaken for anxiety or agitation?",
      "Why do patients on clozapine need regular blood tests?",
      "What would you do if a patient described a side effect in your session?",
    ],
    "Psychologists often see patients more often and for longer than the prescriber, so we may notice side effects first, and side effects are a major reason patients stop medicine. Extrapyramidal effects are most common with high-potency first-generation drugs such as haloperidol. Acute dystonia is a sudden painful muscle spasm, such as the neck twisting or eyes rolling up, within hours or days. Akathisia is an inner restlessness with an urge to keep moving. It is easily mistaken for anxiety or worsening psychosis, is very distressing, and has been linked to suicidal thoughts. Drug-induced parkinsonism, with slowness, stiffness and tremor, can look like negative symptoms or depression. Tardive dyskinesia develops after months or years, with involuntary movements of the mouth, tongue and face. Many second-generation drugs, especially olanzapine and clozapine, cause weight gain, diabetes and raised lipids. Risperidone often raises prolactin, causing missed periods and sexual problems. Clozapine can cause a dangerous fall in white blood cells, so blood counts are monitored, as well as seizures, constipation and drooling. Constipation on clozapine can become dangerous, even life-threatening, so it must always be reported. Neuroleptic malignant syndrome, with fever, rigidity, confusion and unstable pulse and blood pressure, is a medical emergency: the patient needs urgent medical care the same day, so I would alert the treating team at once. Otherwise my role is to notice, record and inform the treating team quickly. I never change the medicine myself, and I help patients talk openly with their psychiatrist.",
    [
      "Why psychologists need this: frequent contact and adherence",
      "Dystonia, akathisia, parkinsonism and tardive dyskinesia",
      "Akathisia or parkinsonism mistaken for psychiatric symptoms",
      "Metabolic, prolactin and clozapine-specific risks",
      "Neuroleptic malignant syndrome as an emergency, and referral to the team",
    ],
    [
      "Suggesting the psychologist adjust or stop the medicine",
      "Labelling akathisia as simple anxiety",
      "Not knowing that neuroleptic malignant syndrome is an emergency",
    ],
    { module: "antipsychotics" }),

  iv("iv-acad-070", 2,
    "Compare structuralism and functionalism. What did each leave behind?",
    [
      "Was Wundt a structuralist?",
      "What was the imageless thought controversy?",
      "How did functionalism prepare the way for behaviourism?",
    ],
    "Wilhelm Wundt set up the first psychology laboratory in Leipzig in 1879 and studied immediate conscious experience with trained introspection and reaction times. His student Edward Titchener took a narrower view to Cornell and named it structuralism. Its aim was to break consciousness into its basic elements, sensations, images and feelings, much as chemistry breaks matter into elements, using highly trained observers who reported raw experience without naming objects. Wundt himself is better described as a voluntarist, interested in how the mind actively organises experience, and he also wrote a large work on culture and language. Functionalism grew in the United States, especially at Chicago, influenced by Darwin. William James, John Dewey and James Angell asked not what consciousness is made of but what it is for: how mental processes help an organism adapt. Structuralism faded because introspection was unreliable. Trained observers in different laboratories disagreed, as in the dispute over whether thought can occur without images. It also left out children, animals and abnormal minds. Functionalism had no single method and so did not survive as a school, but it opened psychology to animal research, individual differences, testing, educational and applied work, and it led directly to behaviourism. Structuralism's lasting legacy is the laboratory method and careful measurement.",
    [
      "Wundt, Leipzig 1879 and Titchener's structuralism",
      "Aims and method of structuralism: elements and introspection",
      "Functionalism's focus on adaptation, with James, Dewey and Angell",
      "Why structuralism declined",
      "Legacy of each school",
    ],
    [
      "Calling Wundt simply the founder of structuralism without nuance",
      "Confusing the aims of the two schools",
      "Giving no legacy or reasons for decline",
    ],
    { module: "foundations" }),

  iv("iv-acad-071", 3,
    "What was the cognitive revolution in psychology, and how did it affect clinical work?",
    [
      "What did Chomsky argue against Skinner?",
      "What are the limits of the computer metaphor of the mind?",
      "Was it really a revolution?",
    ],
    "By the 1950s behaviourism dominated, especially in the United States, and treated inner mental processes as outside science. Several developments changed this. Chomsky's 1959 review of Skinner's Verbal Behavior argued that reinforcement could not explain how children produce and understand sentences they have never heard, and that language needs inner rules. George Miller showed limits on short-term memory in his paper on the magical number seven. Broadbent proposed a filter model of attention based on information theory. Newell and Simon built computer programs that solved problems, which made the mind look like an information processor. Earlier, Tolman had already shown that rats form cognitive maps. In 1967 Ulric Neisser's book Cognitive Psychology named and organised the field. Some historians say it was an evolution rather than a revolution, since cognitive ideas had never fully disappeared and experimental methods carried over from behaviourism. Its effect on clinical work was large. From the mid-1950s and 1960s, Albert Ellis and Aaron Beck argued that thoughts and beliefs shape emotion and behaviour, leading to cognitive therapy and REBT, and later to CBT, which combined cognitive and behavioural methods. The computer metaphor has limits, since it neglects emotion, the body, culture and meaning, which later work on embodiment and neuroscience has tried to restore.",
    [
      "Behaviourism as the starting point",
      "Key events: Chomsky, Miller, Broadbent, Newell and Simon, Neisser",
      "Revolution versus evolution debate",
      "Clinical effect: Beck, Ellis and CBT",
      "Limits of the information-processing metaphor",
    ],
    [
      "Getting the order of events badly wrong",
      "No link to clinical psychology",
      "Treating behaviourism as simply wrong and abandoned",
    ],
    { module: "foundations" }),

  iv("iv-acad-072", 2,
    "Explain Egan's skilled helper model of counselling.",
    [
      "What does SOLER stand for?",
      "What is the difference between basic empathy and challenging?",
      "What are the limits of a stage model?",
    ],
    "Gerard Egan's skilled helper model is a problem-management approach that structures counselling into three stages, with action running through all of them. Stage one is the current picture. The counsellor helps the client tell their story, sees blind spots, and chooses the issues that will make the most difference, which Egan calls leverage. Stage two is the preferred picture: what the client wants instead. The counsellor helps the client imagine possibilities, set realistic goals and commit to them. Stage three is the way forward: brainstorming strategies, choosing those that fit the client's resources and values, and making a plan. Egan stresses that clients must act between sessions, so action is not left to the end. The model rests on core skills. Attending is often taught with SOLER: face the client squarely, keep an open posture, lean slightly forward, keep appropriate eye contact, and stay relaxed. Then come active listening, basic empathy, probing, summarising, and challenging, which helps clients see blind spots and act. The model is practical, easy to teach and fits short-term work in schools, colleges and workplaces. Limits: it can feel mechanical if followed rigidly, clients rarely move through stages in order, and in India I would adapt SOLER, since direct eye contact and posture norms differ by culture and gender.",
    [
      "Three stages: current picture, preferred picture, way forward",
      "Action throughout, not only at the end",
      "Leverage and goal setting",
      "Core skills including SOLER, empathy, probing and challenging",
      "Strengths, limits and cultural adaptation",
    ],
    [
      "Mixing up the order or content of the stages",
      "Treating the model as rigid steps",
      "Applying SOLER without cultural thought",
    ],
    { module: "therapies" }),

  iv("iv-acad-073", 2,
    "Explain the health belief model, and use it to understand why patients in India stop tuberculosis treatment early.",
    [
      "What was added to the model later?",
      "How does the theory of planned behaviour differ?",
      "What are the main criticisms of the health belief model?",
    ],
    "The health belief model was developed in the 1950s by social psychologists in the United States Public Health Service, when few people came for free chest X-ray screening for tuberculosis. It says people take a health action when they feel susceptible to a condition, believe it is serious, believe the action will help, and see few barriers to it. A cue to action, such as a symptom, a reminder or a health worker's visit, triggers the behaviour. Self-efficacy was added later. Treatment for ordinary drug-sensitive tuberculosis lasts about six months, and many patients feel better within weeks. In model terms, perceived severity drops once symptoms ease, so the illness no longer seems serious. Barriers are high: lost wages, travel, side effects, the number of tablets and stigma, which may make patients hide the illness. Perceived benefits of continuing may be unclear if no one has explained relapse and drug resistance. Cues include treatment supporters, reminder calls and community health workers. So I would help explain why the full course matters, reduce barriers, use regular cues, and build self-efficacy. The model's limits are that it assumes rational decisions, gives little weight to emotion, habit and social pressure, and predicts behaviour only modestly. The theory of planned behaviour adds subjective norms and intention.",
    [
      "Origin in tuberculosis screening",
      "Susceptibility, severity, benefits, barriers, cues and self-efficacy",
      "Application: severity falls as symptoms ease, high barriers, stigma",
      "Practical steps tied to each part",
      "Limits and comparison with the theory of planned behaviour",
    ],
    [
      "Listing parts with no application",
      "Blaming patients as careless",
      "No limits of the model",
    ],
    { module: "applied" }),

  iv("iv-acad-074", 2,
    "When would you choose a non-parametric test over a parametric one? Give the matching tests.",
    [
      "What does the central limit theorem have to do with this?",
      "Is a Likert scale item ordinal or interval?",
      "What do you lose by choosing a non-parametric test?",
    ],
    "Parametric tests such as the t-test and ANOVA assume that the scores, or more exactly the sampling distribution or residuals, are roughly normal, that group variances are similar, and that the data are at least interval. Non-parametric tests make fewer assumptions and mostly work with ranks. I would choose one when the data are ordinal, such as ranks or single rating items; when the sample is small and clearly skewed; or when there are outliers that would distort a mean. The matching tests are: Mann-Whitney U for the independent samples t-test; the Wilcoxon signed-rank test for the paired t-test; Kruskal-Wallis for one-way ANOVA; Friedman's test for repeated-measures ANOVA; and Spearman's rho in place of Pearson's r. For nominal data, chi-square tests whether frequencies differ from what is expected. The cost is that when parametric assumptions really hold, non-parametric tests have somewhat less power, so they are a little less likely to detect a real effect. Also, with larger samples the central limit theorem makes the sampling distribution of the mean close to normal, so t-tests are fairly robust to moderate skew. So I would check the data first with plots and descriptives, not apply non-parametric tests by reflex, and report effect sizes either way.",
    [
      "Assumptions of parametric tests",
      "When to choose a non-parametric test",
      "Correct matching pairs of tests",
      "Loss of power when assumptions hold",
      "Robustness with larger samples and checking the data",
    ],
    [
      "Wrong pairs, such as Kruskal-Wallis for paired data",
      "Saying non-parametric tests are always safer with no cost",
      "Saying the raw scores must be perfectly normal",
    ],
    { module: "statistics", exams: ["mcp-entrance", "ma-semester", "ugc-net"] }),

  iv("iv-acad-075", 3,
    "What is the difference between statistical significance and clinical significance? How would you show that a client has truly improved?",
    [
      "How is the reliable change index calculated?",
      "What is a cut-off for clinically significant change?",
      "Why can a very large trial find a significant but useless effect?",
    ],
    "Statistical significance tells us how unlikely a result at least this large would be if there were truly no effect. A p-value below 0.05 does not tell us how large or important the effect is, and with a large sample even a tiny difference becomes significant. So we also report effect sizes, such as Cohen's d, where about 0.2 is small, 0.5 medium and 0.8 large, with confidence intervals. Clinical significance asks whether the change matters in the client's life. Jacobson and Truax proposed a two-part test for an individual client. First, the reliable change index checks that the change is larger than measurement error: the difference between pre and post scores is divided by the standard error of the difference, which is based on the test's reliability and standard deviation. A value above 1.96 means the change is unlikely to be error alone. Second, the client should move past a cut-off, for example from the range of a clinical group into the range of a non-clinical group. A client who meets both is called recovered, one who shows only reliable change is improved, and reliable change in the wrong direction is deterioration. I would add the client's own view, daily functioning and goals, since a score is only one part of improvement.",
    [
      "Meaning and limits of a p-value",
      "Effect size with rough benchmarks",
      "Reliable change index and its logic",
      "Cut-off for moving into the functional range",
      "Client's view and functioning",
    ],
    [
      "Saying p below 0.05 means a large or important effect",
      "Not knowing any way to judge individual change",
      "Ignoring the client's own report",
    ],
    { module: "statistics", exams: ["mcp-entrance", "ma-semester", "ugc-net"] }),

  iv("iv-acad-076", 2,
    "Compare Gregory's and Gibson's theories of perception. Can they be reconciled?",
    [
      "What is an affordance?",
      "How does Gregory explain the Müller-Lyer illusion?",
      "How do the two visual streams relate to this debate?",
    ],
    "Richard Gregory's is a top-down, constructivist theory. The information reaching the eye is incomplete and ambiguous, so the brain forms a best guess, a hypothesis, using knowledge and expectation. Evidence includes ambiguous figures such as the Necker cube, which flips between two readings, and the hollow face illusion, in which a hollow mask is seen as a normal face. Gregory explained the Müller-Lyer illusion as size constancy wrongly applied to cues that look like the corners of rooms and buildings, though this explanation is disputed. James Gibson's is a bottom-up, ecological theory of direct perception. The light reaching a moving observer, the optic array, already contains rich information, such as texture gradients and optic flow, so no inference is needed. Gibson also proposed affordances: we perceive what the environment allows us to do, such as a surface we can walk on. Criticisms: Gregory's theory relies on illusions in artificial, static displays, and cannot explain why perception is usually so accurate. Gibson's cannot easily explain illusions or the role of knowledge and meaning. Neisser's perceptual cycle combines both. Milner and Goodale's two visual streams also help: the dorsal stream, vision for action, fits Gibson, and the ventral stream, vision for recognition, fits Gregory. Modern predictive processing models, which are also used to study hallucinations, extend Gregory's idea.",
    [
      "Gregory: hypothesis testing with examples",
      "Gibson: direct perception, optic array, affordances",
      "Criticisms of each",
      "A reconciliation, such as the perceptual cycle or the two streams",
      "A clinical or modern link",
    ],
    [
      "Swapping top-down and bottom-up",
      "No evidence for either theory",
      "Claiming one theory is simply correct",
    ],
    { module: "sensation-perception" }),
];
