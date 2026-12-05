import type { LongQA } from "@/lib/prep/long-types";

const S = "health" as const;

export const HEALTH_L01: LongQA[] = [
  {
    id: "hlth-l01-001",
    subject: S,
    topic: "biopsychosocial",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Explain the biopsychosocial model of health and illness. How does it differ from the biomedical model? Illustrate with an example.",
    plan: ["Define the biomedical model and its limits", "Describe Engel's biopsychosocial model and its three levels", "Work through one Indian example", "Note uses and criticisms"],
    answer: `## The biomedical model
The biomedical model explains illness as a deviation from normal biological functioning, caused by germs, injury, genes or chemical imbalance. It is reductionist, because it reduces illness to biology; dualist, because it separates mind and body; and it treats health as the absence of disease. It led to great advances such as vaccines and antibiotics, but it cannot explain why two people with the same infection or injury fare very differently, or why behaviour such as smoking causes so much disease.

## Engel's biopsychosocial model
In 1977 the psychiatrist George Engel proposed that health and illness result from the interaction of three levels:
- Biological: genes, infection, physiology, nervous and immune systems.
- Psychological: beliefs, emotions, coping, behaviour, personality.
- Social: family, culture, social class, work, health services and policy.
The levels are linked in a system, so a change at one level affects the others. Health becomes a positive state, not merely the absence of disease, and both causes and treatment are multiple.

## An example: type 2 diabetes in an Indian city
Biologically, a family history and central obesity raise insulin resistance. Psychologically, stress raises cortisol and blood sugar, and beliefs such as "tablets damage the kidneys" lead to missed doses. Depression is common and lowers self-care. Socially, sedentary jobs, long commutes, cheap high-calorie food, festivals centred on sweets and the cost of care all matter. Good care therefore combines medicine with education, problem-solving for diet and exercise, screening for depression and family involvement.

## Uses
- Guides integrated care, such as collaborative care for diabetes and depression.
- Explains placebo effects, the role of stress in illness and differences in recovery.
- Supports the place of psychologists in hospitals and primary care.

## Criticisms
- It is broad and does not say how much each level matters or how levels interact.
- It can become a checklist without real integration.
- Busy clinics may find it hard to apply.
Even so, it remains the foundation of health psychology and of modern medical training.`,
    keyPoints: ["Biomedical model as reductionist and dualist", "Engel 1977 and the three interacting levels", "Health as a positive state", "A worked example across all three levels", "Practical uses in care", "At least one limitation"],
    pitfalls: ["Listing the three levels without showing how they interact", "Giving an example that uses only one level"],
    module: "applied/1-2",
    ref: "Engel 1977; Suls & Rothman 2004",
  },
  {
    id: "hlth-l01-002",
    subject: S,
    topic: "lazarus-transactional",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Describe Lazarus and Folkman's transactional model of stress and coping. Why is it called transactional?",
    plan: ["Contrast stimulus and response views of stress", "Explain primary and secondary appraisal and reappraisal", "Describe coping and its two functions", "Evaluate the model"],
    answer: `## From stimulus and response to transaction
Earlier views treated stress either as a stimulus, such as life events on the Holmes and Rahe scale, or as a response, such as Selye's general adaptation syndrome. Neither explains why the same event, such as a board exam, overwhelms one student and energises another. Lazarus and Folkman defined stress as a relationship between the person and the environment that the person appraises as taxing or exceeding their resources and endangering wellbeing.

## Appraisal
- Primary appraisal asks, "Is this relevant, and what is at stake?" An event may be judged irrelevant, benign-positive or stressful. Stressful appraisals are harm or loss already done, threat of future harm, or challenge, a chance for gain or growth.
- Secondary appraisal asks, "What can I do?" The person weighs coping options and resources such as skills, money, time and social support.
- Reappraisal follows as new information comes in, so appraisal is continuous, not a single judgement.
Stress results when demands are appraised as exceeding resources.

## Coping
Coping is constantly changing cognitive and behavioural effort to manage specific demands appraised as taxing.
- Problem-focused coping changes the situation, for example making a study plan or seeking information.
- Emotion-focused coping manages feelings, for example seeking comfort, reappraising or prayer.
Neither is always better: problem-focused coping suits controllable stressors, and emotion-focused coping suits uncontrollable ones, the goodness-of-fit idea. Coping outcomes then feed back into appraisal.

## Why transactional
Person and environment influence each other over time. The meaning of an event depends on the person's goals, beliefs and resources, and the person's coping changes the situation, which changes the next appraisal. Stress is neither in the event nor in the person alone, but in the transaction between them.

## Evaluation
- Strengths: explains individual differences, guides interventions such as stress inoculation training and CBT, and is supported by research on challenge and threat appraisals.
- Limitations: appraisal is hard to measure separately from distress, the model is mainly cognitive and pays less attention to biology and culture, and coping checklists rely on memory. In collectivist settings such as India, coping is often shared with family, which the original model underplays.`,
    keyPoints: ["Definition as a person-environment relationship", "Primary appraisal with harm, threat and challenge", "Secondary appraisal of resources", "Reappraisal as ongoing", "Problem-focused and emotion-focused coping with goodness of fit", "Why it is called transactional", "Balanced evaluation"],
    pitfalls: ["Confusing primary with secondary appraisal", "Saying problem-focused coping is always better"],
    module: "applied/1-2",
    ref: "Lazarus & Folkman 1984",
  },
  {
    id: "hlth-l01-003",
    subject: S,
    topic: "selye-gas",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on Selye's General Adaptation Syndrome.",
    plan: ["State what Selye observed", "Describe the three stages", "Give one strength and one criticism"],
    answer: `## Selye's observation
Hans Selye noticed that rats exposed to very different stressors, such as cold, injury and injections, showed the same pattern: enlarged adrenal glands, shrunken thymus and stomach ulcers. He proposed a general, non-specific response of the body to any demand, which he called the General Adaptation Syndrome.

## The three stages
- Alarm: the body detects the stressor and mobilises, with sympathetic arousal and release of adrenaline and cortisol. Resistance to the stressor drops briefly, then rises.
- Resistance: if the stressor continues, the body adapts, with arousal staying high and resources being used to cope.
- Exhaustion: with long-lasting stress, resources run down, and illnesses of adaptation such as ulcers, high blood pressure and lowered immunity may appear.

## Evaluation
The model was important in linking stress with physical illness and in showing the role of the HPA axis. However, it ignores psychological appraisal, since people react differently to the same event, and later research showed that stress responses are not completely uniform across stressors. The exhaustion stage is now explained more by the harmful effects of stress hormones themselves, as in the idea of allostatic load, than by running out of resources.`,
    keyPoints: ["Non-specific response to many stressors", "Alarm, resistance and exhaustion in order", "Role of adrenal hormones", "Illnesses of adaptation", "Critique: ignores appraisal and uniformity"],
    module: "applied/1-2",
    ref: "Selye 1956",
  },
  {
    id: "hlth-l01-004",
    subject: S,
    topic: "pni-basics",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "What is psychoneuroimmunology? Discuss the evidence that psychological stress affects immunity and health.",
    plan: ["Define the field and its pathways", "Present key studies", "Explain inflammation and chronic stress", "Note implications and cautions"],
    answer: `## What psychoneuroimmunology studies
Psychoneuroimmunology (PNI) studies how psychological processes, the nervous system, the endocrine system and the immune system interact. The term was introduced by Robert Ader. The brain influences immunity through two main routes: the sympathetic nervous system, whose nerves reach the spleen, thymus and lymph nodes, and the HPA axis, whose end product cortisol changes immune cell activity. Immune cells, in turn, send cytokines that act on the brain.

## Key evidence
- Conditioned immunosuppression: Ader and Cohen paired saccharin water with an immune-suppressing drug in rats. Later, saccharin alone suppressed immunity, showing that the immune system can be shaped by learning.
- Exam stress: medical students showed lower natural killer cell activity during exams, and lonelier, more stressed students responded less well to a hepatitis B vaccine.
- Caregiving: women caring for a relative with dementia took longer to heal a standard small wound than matched controls.
- Common cold: Cohen gave healthy volunteers nasal drops containing cold viruses. The higher their stress scores, the more likely they were to develop a cold, even after controlling for health habits.

## Inflammation and chronic stress
Short-term stress mobilises some immune defences, but chronic stress tends to suppress protective responses while increasing pro-inflammatory cytokines such as interleukin-6. Long exposure to cortisol can also cause glucocorticoid resistance, so cortisol no longer damps inflammation. Low-grade inflammation is linked to heart disease, diabetes and depression, and cytokines produce sickness behaviour such as fatigue and withdrawal.

## Implications
- Stress management, social support, sleep and exercise may help immune function, and some trials of CBT and mindfulness show small changes in immune markers.
- Caregivers and people under chronic stress need support for their own health.

## Cautions
Immune changes in many studies are small and within normal ranges, and links to actual disease are not always shown. Health behaviours such as sleep, smoking and alcohol partly carry the effect. So PNI supports a biopsychosocial view, but it does not mean that thoughts alone cause or cure illness.`,
    keyPoints: ["Definition and the sympathetic and HPA routes", "Conditioned immunosuppression", "Exam, caregiving and wound studies", "Cohen's common cold study", "Chronic stress and inflammation", "Caution about effect sizes and behaviour"],
    pitfalls: ["Claiming that stress always suppresses all immunity", "Ignoring health behaviours as a pathway"],
    module: "applied/2-1",
    ref: "Ader & Cohen 1975; Kiecolt-Glaser et al. 1995; Cohen et al. 1991; Segerstrom & Miller 2004",
  },
  {
    id: "hlth-l01-005",
    subject: S,
    topic: "hbm",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Explain the Health Belief Model with an example of cervical cancer screening in India. Evaluate the model.",
    plan: ["Origin of the model", "Components with the example", "Evidence", "Strengths and limitations"],
    answer: `## Origin
The Health Belief Model was developed in the 1950s by social psychologists in the US Public Health Service, including Rosenstock, to understand why people did not use free tuberculosis screening. It assumes that health behaviour depends on how people perceive a health threat and the action that could reduce it.

## Components, with an example
Take a 40-year-old woman in a village near Nashik who is offered free cervical screening.
- Perceived susceptibility: does she think she could get cervical cancer? If she believes it affects only women with many partners, she may feel safe.
- Perceived severity: does she see it as serious? Most women do.
- Perceived benefits: does she believe screening can catch disease early and save her life?
- Perceived barriers: fear of pain and embarrassment, a male doctor, lost wages, travel and fear of the result.
- Cues to action: a reminder from an ASHA worker, a relative's diagnosis or a health camp.
- Self-efficacy, added later: her confidence that she can go through with the test.
Demographic and social factors, such as education and family support, shape these beliefs. She is most likely to attend if she feels susceptible, sees benefits outweighing barriers and gets a cue.

## Evidence
Reviews find that perceived barriers and benefits are the strongest predictors, while susceptibility and severity predict weakly. The overall predictive power is modest.

## Strengths
- Simple, intuitive and widely used to design screening and vaccination campaigns.
- Points to practical targets, especially reducing barriers, for example by using women staff, self-sampling and flexible timings.

## Limitations
- It does not specify how the components combine.
- It leaves out intention, habits, emotions such as fear, and social norms.
- It is static and does not describe stages of change.
- It assumes rational decision-making, while many health choices are automatic or shaped by the environment.
These limits led to models such as the Theory of Planned Behaviour and the Health Action Process Approach.`,
    keyPoints: ["Origin in screening research", "Six components with clear definitions", "Each component applied to the example", "Barriers and benefits predict best", "Practical uses", "At least two limitations"],
    pitfalls: ["Leaving out cues to action or self-efficacy", "Giving no evaluation"],
    module: "applied/1-2",
    ref: "Rosenstock 1974; Champion & Skinner 2008; Carpenter 2010",
  },
  {
    id: "hlth-l01-006",
    subject: S,
    topic: "tpb",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Describe Ajzen's Theory of Planned Behaviour and discuss the intention-behaviour gap.",
    plan: ["Theory of Reasoned Action as background", "Three predictors of intention", "Direct role of perceived control", "The intention-behaviour gap and remedies"],
    answer: `## Background
Fishbein and Ajzen's Theory of Reasoned Action held that behaviour follows intention, and intention follows attitudes and subjective norms. Because many health behaviours are not fully under a person's control, Ajzen added perceived behavioural control, creating the Theory of Planned Behaviour.

## The model
- Attitude towards the behaviour: beliefs about its outcomes weighted by how good or bad they are. "Walking daily will control my sugar, which is very good."
- Subjective norm: beliefs about what important others think, weighted by motivation to comply. "My doctor and my wife want me to walk."
- Perceived behavioural control: how easy or hard the behaviour seems, based on beliefs about barriers and facilitators. "I have no safe place to walk."
These three predict intention, and intention predicts behaviour. Perceived control can also predict behaviour directly, because it partly reflects real control.

## Evidence
Meta-analyses show that the model explains a good share of the variance in intentions and a smaller share of behaviour, with self-reported behaviour predicted better than objectively measured behaviour. Perceived control and attitudes are usually the strongest predictors, and subjective norms the weakest, though norms may matter more in collectivist cultures such as India.

## The intention-behaviour gap
Many people who intend to act do not. Studies suggest that about half of intenders fail to follow through. Reasons include forgetting, competing goals, habits, obstacles and weak or unstable intentions. A review of experiments found that a medium-to-large change in intention produced only a small-to-medium change in behaviour.

## Bridging the gap
- Implementation intentions, if-then plans, link a cue to an action: "If it is 7 pm after dinner, I will walk for 20 minutes."
- Action planning and coping planning, as in the Health Action Process Approach.
- Self-monitoring, reminders and changing the environment.
- Building habits through repetition in stable contexts.

## Evaluation
The model is clear and testable and guides interventions, but it neglects emotions, habits and past behaviour, assumes rational deliberation, and focuses on intention more than action. Its weakness in predicting behaviour is the main reason later models added a volitional phase.`,
    keyPoints: ["Link to the Theory of Reasoned Action", "Attitude, subjective norm and perceived control", "Direct path from perceived control", "Evidence on variance explained", "Intention-behaviour gap with reasons", "Planning and implementation intentions as remedies"],
    module: "applied/1-2",
    ref: "Ajzen 1991; Armitage & Conner 2001; Webb & Sheeran 2006",
  },
  {
    id: "hlth-l01-007",
    subject: S,
    topic: "ttm",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Explain the Transtheoretical Model of behaviour change with reference to quitting tobacco. Critically evaluate it.",
    plan: ["Origin of the model", "Stages of change with tobacco examples", "Processes, decisional balance and self-efficacy", "Stage-matched help", "Critique"],
    answer: `## Origin
Prochaska and DiClemente developed the Transtheoretical Model from studies of people who quit smoking on their own and in therapy. It is called transtheoretical because it draws processes from many theories of therapy.

## Stages of change
- Precontemplation: no intention to change in the next six months. "Bidis do me no harm."
- Contemplation: intending to change within six months, often stuck in ambivalence. "I know I should stop, maybe next year."
- Preparation: intending to act within a month, with small steps taken, such as calling a quitline.
- Action: has changed within the last six months, such as stopping gutka.
- Maintenance: change kept for more than six months, working to prevent relapse.
Relapse is common, and people often cycle through the stages several times.

## Other constructs
- Processes of change: experiential processes, such as consciousness raising and self-re-evaluation, help early stages; behavioural processes, such as stimulus control, counterconditioning and helping relationships, help later stages.
- Decisional balance: the pros of changing rise and the cons fall as people move forward.
- Self-efficacy rises and temptation falls across the stages.

## Stage-matched help
For a precontemplator, the counsellor raises awareness and uses motivational interviewing without pressure. For a contemplator, she explores ambivalence and pros and cons. In preparation, she helps set a quit date and plan, and refers for medicines from a doctor. In action and maintenance, she teaches coping with cravings and high-risk situations.

## Critique
- The stages are arbitrary time divisions rather than distinct stages, and many people do not fit neatly.
- Trials of stage-matched interventions often show no better results than unmatched ones.
- The model neglects social and economic factors, such as tobacco prices and advertising.
- It is mainly descriptive.
Despite these problems, it is popular because it reminds clinicians to meet people where they are, and it fits well with motivational interviewing. It also normalises relapse as part of change rather than failure, which helps people try again. In India, where smokeless tobacco is common and many users have never been offered help, the model reminds health workers that a brief, respectful conversation can move a precontemplator towards change.`,
    keyPoints: ["Five stages with time frames", "Relapse and cycling", "Processes of change", "Decisional balance and self-efficacy", "Stage-matched interventions", "Critique of stage validity and trial results"],
    pitfalls: ["Getting the six-month and one-month time frames wrong", "Omitting the critique"],
    module: "applied/1-2",
    ref: "Prochaska & DiClemente 1983; West 2005; Bridle et al. 2005",
  },
  {
    id: "hlth-l01-008",
    subject: S,
    topic: "gate-control",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Describe Melzack and Wall's gate control theory of pain. How did it change the understanding of pain?",
    plan: ["Earlier specificity theory", "Mechanism of the gate", "What opens and closes it", "Evidence and importance", "Later neuromatrix theory"],
    answer: `## Before gate control
Specificity theory, from Descartes onwards, held that pain is a direct signal travelling from damaged tissue to a pain centre in the brain, so pain should match injury. It could not explain phantom limb pain, soldiers who feel little pain from severe wounds, or chronic pain without clear damage.

## The gate
Melzack and Wall proposed in 1965 a gating mechanism in the dorsal horn of the spinal cord, in the substantia gelatinosa.
- Small-diameter fibres, A-delta and C fibres, carry pain signals and tend to open the gate.
- Large-diameter A-beta fibres carry touch and pressure and tend to close it.
- Descending signals from the brain, carrying attention, emotion and expectation, can open or close it.
When the gate is open, signals pass to transmission cells and up to the brain, and pain is felt.

## What opens and closes the gate
| Opens the gate | Closes the gate |
| Injury and inflammation | Rubbing or massage, which stimulates large fibres |
| Anxiety, worry and attention to pain | Relaxation, distraction and positive mood |
| Boredom and low activity | Absorbing activity |
| Expecting pain | Expecting relief, as in placebo |

## Evidence and importance
Rubbing a bumped elbow eases pain, and transcutaneous electrical nerve stimulation uses the same principle. Descending inhibition from the periaqueductal grey, using the body's own opioids, explains reduced pain in battle and in placebo analgesia. The theory showed that pain is not a simple reading of damage but is shaped by psychological factors. It gave a scientific basis for psychological treatments such as relaxation, distraction, CBT and graded activity.

## Later developments
The exact spinal circuitry Melzack and Wall proposed has been revised, but the central idea of modulation remains. Melzack later proposed the neuromatrix theory, in which a widespread brain network generates the experience of pain and body self, explaining phantom limb pain even without input from the limb.`,
    keyPoints: ["Problems with specificity theory", "Dorsal horn gate", "Small and large fibres", "Descending brain influences", "Psychological factors that open and close the gate", "Impact on treatment", "Neuromatrix as a later development"],
    module: "applied/2-1",
    ref: "Melzack & Wall 1965; Melzack 1999",
  },
  {
    id: "hlth-l01-009",
    subject: S,
    topic: "fear-avoidance",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Explain the fear-avoidance model of chronic pain and describe psychological treatment for chronic low back pain.",
    plan: ["Acute versus chronic pain", "The fear-avoidance cycle", "Recovery route", "Psychological treatments and evidence", "A short case"],
    answer: `## Acute and chronic pain
Acute pain warns of tissue damage and fades as healing occurs. Pain that persists or recurs for more than three months is chronic. In chronic low back pain, scans often do not explain the level of pain and disability, so psychological factors become central.

## The fear-avoidance model
Vlaeyen and Linton described two routes after an episode of pain.
- In the avoidance route, the person interprets pain catastrophically ("my spine is damaged, bending will paralyse me"). This leads to fear of movement and reinjury, hypervigilance to body sensations, and avoidance of activity. Avoidance leads to disuse, deconditioning, low mood and disability, which increase pain and fear, so the cycle continues.
- In the confrontation route, the person sees pain as non-threatening, stays active and recovers.
Catastrophising, fear of movement and depression predict which route a person takes.

## Psychological treatment
- Education: explaining that hurt does not mean harm and that activity is safe and helpful.
- CBT for pain: identifying and challenging catastrophic thoughts, problem-solving and relaxation.
- Graded activity and pacing: increasing activity by plan rather than by pain, setting quotas and reinforcing progress, based on operant principles.
- Graded exposure in vivo: a hierarchy of feared movements, such as bending to lift a bucket, practised until fear reduces.
- Acceptance and commitment therapy: accepting pain and acting on values instead of fighting pain.
- Involving family to reduce reinforcement of pain behaviour.
Reviews find that CBT and multidisciplinary programmes produce small to moderate improvements in disability and mood, with smaller effects on pain intensity. Psychologists work alongside doctors and physiotherapists, and any medicine decisions remain with the doctor.

## A brief case
Fatima, 34, a teacher in Lucknow, has had back pain for six months. Scans are normal, but she has stopped climbing stairs and lifting her child. Treatment would explain pain, challenge the belief that her spine is fragile, build a hierarchy of avoided movements, set goals linked to her values such as returning to school, and plan gradual increases in activity.`,
    keyPoints: ["Definition of chronic pain", "Catastrophising and fear of movement", "Avoidance, disuse and the cycle", "Confrontation route", "CBT, graded activity and graded exposure", "ACT and family involvement", "Modest effect sizes"],
    pitfalls: ["Advising rest until pain goes", "Suggesting the psychologist changes pain medicines"],
    module: "applied/2-1",
    ref: "Vlaeyen & Linton 2000; Williams et al. 2020",
  },
  {
    id: "hlth-l01-010",
    subject: S,
    topic: "adherence",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "What is adherence to treatment? Discuss the factors affecting adherence and ways of improving it, with Indian examples.",
    plan: ["Define adherence and its scale", "Types of non-adherence", "Factors at several levels", "Measurement", "Ways to improve"],
    answer: `## Adherence
Adherence is the extent to which a person's behaviour, such as taking medicines, following diet or attending appointments, agrees with recommendations agreed with a health provider. The term replaced compliance, which implied passive obedience. The World Health Organization estimated that only about half of people with long-term conditions in developed countries take their treatment as recommended, and rates are often lower in low-resource settings.

## Types of non-adherence
- Unintentional: forgetting, confusion about instructions, or practical barriers such as cost.
- Intentional: deciding not to take treatment because of beliefs, such as "I feel fine, so I do not need the tablet" or fear of side effects.

## Factors
- Patient: beliefs about illness and medicines, low health literacy, depression, forgetfulness.
- Illness: no symptoms, as in high blood pressure; chronic conditions; quick relief, as when TB symptoms ease early.
- Treatment: complex regimens, many doses, side effects and long duration.
- Provider: poor communication, little time, not checking understanding.
- System and social: cost, distance, stock-outs, stigma, as with HIV, and family support.
Horne's necessity-concerns framework shows that adherence depends on the balance between beliefs that medicine is needed and concerns about harm.

## Measurement
Self-report, pill counts, pharmacy refill records, drug levels and electronic pill bottles. Self-report overestimates adherence, so combining methods is best.

## Improving adherence
- Clear communication, shared decisions and checking understanding by teach-back.
- Exploring beliefs and concerns and correcting misunderstandings.
- Simplifying regimens, which only the doctor can do, using pill boxes and linking doses to routines.
- Reminders, such as text messages and phone calls.
- Treating depression and addressing stigma.
- Support from family, community workers and peers, as in India's TB programme with treatment supporters and in HIV care.
- Reducing costs, as with free drugs and support schemes for TB patients.
Most successful programmes combine several of these, because non-adherence has several causes. A psychologist can help by exploring beliefs, building routines and treating depression, but must refer any wish to change or stop medicines back to the prescribing doctor. Telling patients firmly to comply, without understanding their reasons, rarely works for long.`,
    keyPoints: ["Definition and shift from compliance", "Scale of the problem", "Intentional and unintentional types", "Factors at patient, illness, treatment, provider and system levels", "Necessity-concerns framework", "Measurement methods", "Multi-component interventions with Indian examples"],
    module: "applied/2-1",
    ref: "WHO 2003; Horne & Weinman 1999; Nieuwlaat et al. 2014",
  },
  {
    id: "hlth-l01-011",
    subject: S,
    topic: "social-support",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss the role of social support in health. Explain the main-effect and buffering hypotheses.",
    plan: ["Define and classify social support", "Evidence linking support to health", "Two hypotheses", "Mechanisms and costs"],
    answer: `## What social support is
Social support is the perception or experience that one is cared for, valued and part of a network of mutual help. It can be:
- Emotional: love, empathy and reassurance.
- Instrumental or tangible: practical help such as money or caring for a patient.
- Informational: advice and guidance.
- Appraisal or companionship: feedback and shared activity.
Researchers distinguish structural support, the size and frequency of contact in a network, from functional support, what the network provides, and perceived support from support actually received.

## Evidence
- The Alameda County study found that people with fewer social ties had higher mortality over nine years.
- A meta-analysis of 148 studies found that stronger social relationships were linked with about 50 percent greater likelihood of survival, an effect comparable to quitting smoking.
- Support predicts better recovery after heart attack, lower blood pressure and better adherence.
- In India, family support is central in caring for people with chronic and mental illness.

## Two hypotheses
- Main-effect hypothesis: social networks benefit health at all times, regardless of stress, through belonging, a sense of identity, and encouragement of healthy habits.
- Buffering hypothesis: support protects mainly when stress is high, by changing appraisal, as a person feels able to cope, and by reducing the physiological stress response.
Cohen and Wills concluded that both are supported: structural measures more often show main effects, and perceived functional support more often shows buffering.

## Mechanisms
Support may lower cardiovascular and cortisol responses to stress, reduce inflammation, encourage health behaviour and adherence, and reduce depression. Oxytocin and tend-and-befriend responses may also play a role.

## Costs and limits
Support is not always helpful. Visible support can make the receiver feel indebted or incompetent, unwanted or controlling help can harm, and relationships also bring conflict and caregiving burden. Matching support to the person's needs matters, and perceived support predicts health better than the amount received.`,
    keyPoints: ["Types of support", "Structural versus functional and perceived versus received", "Mortality evidence", "Main-effect hypothesis", "Buffering hypothesis", "Physiological and behavioural mechanisms", "Costs of support"],
    module: "applied/1-2",
    ref: "Berkman & Syme 1979; Cohen & Wills 1985; Holt-Lunstad et al. 2010",
  },
  {
    id: "hlth-l01-012",
    subject: S,
    topic: "coping-types",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Classify coping strategies and discuss which strategies are adaptive. Give examples from Indian contexts.",
    plan: ["Define coping", "Main classifications", "What makes coping adaptive", "Indian examples", "Measurement"],
    answer: `## Coping
Coping is the cognitive and behavioural effort to manage demands that are appraised as taxing or exceeding resources. It is a process, not a fixed trait, though people have preferred styles.

## Classifications
- Problem-focused and emotion-focused: changing the problem, such as making a study plan, versus managing feelings, such as seeking comfort.
- Approach and avoidance: engaging with the stressor through planning, seeking information and acceptance, versus avoiding it through denial, distraction, wishful thinking or substance use.
- Proactive coping: acting in advance of a likely stressor, such as saving money before an expected job loss.
- Meaning-focused coping: finding benefit or meaning in adversity, often drawing on values and faith.
- Social and dyadic coping: coping together with others, such as a couple managing illness jointly.
Carver's COPE inventory measures many specific strategies, including active coping, planning, positive reframing, acceptance, humour, religion, venting, denial, substance use and behavioural disengagement.

## Which strategies are adaptive
No strategy is good in all situations. The goodness-of-fit idea says:
- Problem-focused coping suits controllable stressors, such as preparing for an exam.
- Emotion-focused strategies such as acceptance and reframing suit uncontrollable stressors, such as a terminal diagnosis in a relative.
- Avoidance can help in the short term, for example before surgery, but long-term avoidance, denial and substance use predict poorer outcomes.
- Flexibility, the ability to choose and change strategies, predicts better adjustment.

## Indian examples
- Caregivers of people with schizophrenia often use religious coping, collusion with family and seeking support from extended family.
- Students in coaching hubs may use problem-focused planning, but also avoidance such as excessive gaming.
- Prayer, visits to temples or dargahs and acceptance of fate may help people cope with what cannot be changed, but can also delay treatment if they replace medical care.
Collectivist settings rely more on family and shared coping, which Western measures may not fully capture.

## Measurement
Checklists such as the Ways of Coping and the Brief COPE rely on recall and do not show whether a strategy worked. Daily diaries and ecological momentary assessment give more accurate pictures.`,
    keyPoints: ["Definition as process", "Problem and emotion focus", "Approach and avoidance", "Proactive and meaning-focused coping", "Goodness of fit and flexibility", "Indian examples including religious coping", "Measurement limits"],
    module: "applied/1-2",
    ref: "Lazarus & Folkman 1984; Carver et al. 1989; Cheng 2001",
  },
  {
    id: "hlth-l01-013",
    subject: S,
    topic: "type-a",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on Type A and Type D personality and heart disease.",
    plan: ["Type A pattern and early studies", "Hostility as the toxic part", "Type D and current view"],
    answer: `## Type A
Cardiologists Friedman and Rosenman described the Type A behaviour pattern: competitive achievement striving, time urgency and impatience, and hostility. In the Western Collaborative Group Study, Type A men had about twice the rate of coronary heart disease of Type B men.

## Hostility
Later studies often failed to replicate the overall link. When Type A was broken into parts, cynical hostility and anger turned out to be the toxic element, linked to heart disease through high cardiovascular reactivity, poor health habits and less social support.

## Type D
Denollet described the Type D, or distressed, personality: high negative affectivity combined with high social inhibition, measured by the DS14. Early studies linked it to poorer outcomes in heart patients, but later, larger studies found weaker and less consistent effects.

## Current view
Rather than whole personality types, specific factors such as hostility, depression, anxiety, social isolation and chronic stress are now seen as risk factors for heart disease, and the INTERHEART study found psychosocial stress to be a significant risk factor across many countries, including India.`,
    keyPoints: ["Three features of Type A", "Western Collaborative Group Study", "Hostility as the active ingredient", "Type D as negative affectivity plus social inhibition", "Current focus on specific psychosocial risks"],
    module: "applied/2-1",
    ref: "Friedman & Rosenman 1974; Chida & Steptoe 2009; Denollet 2005; Rosengren et al. 2004",
  },
  {
    id: "hlth-l01-014",
    subject: S,
    topic: "common-sense-model",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Explain Leventhal's Common-Sense Model of illness self-regulation and its implications for clinical practice.",
    plan: ["Overview and parallel processing", "Five illness representations", "Coping and appraisal", "Evidence and clinical uses"],
    answer: `## Overview
Leventhal's Common-Sense Model says that people act as problem solvers who build their own ideas about an illness and use them to guide coping. It runs in two parallel tracks: a cognitive representation of the illness and an emotional representation, such as fear or anger, which also needs managing.

## Illness representations
- Identity: the label and the symptoms linked to it. "High blood pressure means headaches."
- Cause: beliefs about what caused it, such as stress, diet, germs, heredity or karma.
- Timeline: whether it is acute, chronic or cyclical.
- Consequences: how serious its effects on life are.
- Cure or control: whether it can be cured or controlled by treatment or oneself.
Later work added coherence, how well the person understands the illness, and treatment beliefs.

## The process
Representations guide coping, such as taking tablets, changing diet or visiting a healer. The person then appraises whether coping is working, and this feeds back to the representation. If a man believes his blood pressure causes headaches, he may take tablets only when he has a headache, and since he feels well most of the time, he may conclude the illness is gone.

## Evidence
Illness perceptions measured by the Illness Perception Questionnaire predict adherence, return to work and recovery in heart disease, diabetes and other conditions. In a well-known trial, a brief hospital intervention that changed illness beliefs after a first heart attack led to faster return to work and fewer angina symptoms.

## Clinical uses
- Ask patients what they think caused the illness, how long it will last and how it can be controlled.
- Correct mismatches, for example explaining that hypertension is usually symptom-free and needs daily treatment.
- Respect cultural explanations, such as karma or evil eye, while linking them with medical care.
- Address fear and other emotional responses, not just information.
- Use simple tools such as the Brief Illness Perception Questionnaire in clinics.

## Limits
The model focuses on individual beliefs and gives less weight to social and economic barriers, and the links between beliefs and behaviour are moderate.`,
    keyPoints: ["Parallel cognitive and emotional tracks", "Five representations with examples", "Coping and appraisal feedback loop", "Illness perception evidence", "Heart attack intervention trial", "Clinical applications including culture", "One limitation"],
    module: "applied/2-1",
    ref: "Leventhal et al. 1992; Petrie et al. 2002; Hagger & Orbell 2003",
  },
  {
    id: "hlth-l01-015",
    subject: S,
    topic: "community-india",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Describe the major community mental health initiatives in India and the challenges they face.",
    plan: ["The treatment gap", "National programmes", "Task sharing and NGOs", "Law and rights", "Challenges"],
    answer: `## The need
The National Mental Health Survey of 2015 to 2016 found that about one in ten adults had a current mental disorder, and that treatment gaps ranged from about 70 to over 90 percent for different disorders. Specialists are few and concentrated in cities, so community-based approaches are essential.

## National programmes
- National Mental Health Programme, launched in 1982, aimed to integrate mental health into general health care.
- District Mental Health Programme, started in 1996, grew from the Bellary pilot. A district team trains primary care staff, provides outpatient and outreach services, and runs awareness and suicide prevention activities.
- Ayushman Bharat health and wellness centres now include mental health screening and care at primary level, and the school health programme trains teachers as wellness ambassadors.
- Tele-MANAS, launched in 2022, is a national tele mental health service on 14416, with trained counsellors in state cells and specialists as a second tier, in many languages.
- The National Suicide Prevention Strategy of 2022 aims to reduce suicide mortality through surveillance, means restriction, school and community programmes and media guidelines.

## Task sharing and NGOs
Trials in India, such as programmes using lay counsellors in Goa for depression and harmful drinking, show that trained, supervised non-specialists can deliver effective brief psychological help. Accredited social health activists have been trained to screen and support people in some states. NGOs such as The Banyan provide care for homeless people with mental illness, and community-based rehabilitation helps people with disabilities live in their communities.

## Law and rights
The Mental Healthcare Act 2017 gives a right to access mental health care close to home, decriminalises attempted suicide, bans chaining and unmodified ECT, and promotes community living.

## Challenges
- Shortage of trained staff and weak supervision.
- Uneven implementation of the district programme across states, with low funding.
- Stigma and reliance on faith healers that delay care.
- Poor integration with general health systems and data.
- Social determinants such as poverty, unemployment and violence remain unaddressed.
Community psychology argues for combining services with prevention, rights and action on social conditions.`,
    keyPoints: ["Treatment gap figures from the national survey", "NMHP and DMHP", "Tele-MANAS and Ayushman Bharat", "Task sharing evidence", "Role of NGOs", "MHCA rights", "At least three challenges"],
    module: "applied/2-4",
    ref: "NMHS 2016; Patel et al. 2010; MHCA 2017; Tele-MANAS",
  },
  {
    id: "hlth-l01-016",
    subject: S,
    topic: "prevention-levels",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on levels of prevention in mental health with examples.",
    plan: ["Caplan's three levels", "IOM's universal, selective and indicated", "Indian examples"],
    answer: `## Caplan's levels
Gerald Caplan described three levels of prevention.
- Primary prevention stops a disorder from starting, by reducing risk and building strengths. Example: life skills classes for all Class 8 students.
- Secondary prevention detects and treats a disorder early to shorten it. Example: screening for depression in primary care, followed by prompt treatment.
- Tertiary prevention reduces disability and relapse in an established disorder. Example: rehabilitation and supported employment for people with schizophrenia.

## The IOM framework
Because secondary and tertiary prevention overlap with treatment, the Institute of Medicine reserved prevention for efforts before a disorder is diagnosed:
- Universal: for a whole population, such as a school wellbeing programme.
- Selective: for groups at higher risk, such as children of parents with depression.
- Indicated: for people with early symptoms not yet meeting criteria, such as students with high depression scores.

## Indian examples
Suicide prevention through restricting highly toxic pesticides is a universal measure. Support for children in disaster-affected areas is selective prevention. School counsellors' work with students showing early distress is indicated prevention.`,
    keyPoints: ["Primary, secondary and tertiary with examples", "Universal, selective and indicated", "Difference between the two frameworks", "Indian examples"],
    module: "applied/2-4",
    ref: "Caplan 1964; Mrazek & Haggerty 1994",
  },
  {
    id: "hlth-l01-017",
    subject: S,
    topic: "placebo",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on the placebo effect and its implications for health care.",
    plan: ["Definition and examples", "Mechanisms", "Nocebo and ethics"],
    answer: `## The placebo effect
A placebo is an inert treatment, such as a sugar pill or sham procedure. The placebo effect is the real improvement that follows from the person's expectations and the treatment context, not from the active ingredient. It is strongest for subjective symptoms such as pain, nausea, fatigue and mood. Features such as the colour and price of pills, injections and a warm, confident clinician can increase it.

## Mechanisms
- Expectancy: believing a treatment will help changes perception and brain activity.
- Conditioning: past experience with real medicines produces learned responses.
- Brain chemistry: placebo pain relief involves the body's own opioids, since it can be reduced by naloxone, and placebo effects in Parkinson's disease involve dopamine release.
- Anxiety reduction and the care relationship.

## Implications
In drug trials, placebo control is needed to show that a medicine works beyond expectation. The nocebo effect, harm from negative expectations, explains why people may report side effects listed on forms even with placebo. Deceptive placebo use in practice raises ethical problems, but clinicians can harness placebo factors honestly through warmth, clear explanation and positive but realistic expectations, and open-label placebos have shown some benefit.`,
    keyPoints: ["Definition with examples", "Strongest for subjective symptoms", "Expectancy and conditioning", "Endogenous opioids", "Nocebo", "Ethical use in practice"],
    module: "applied/2-1",
    ref: "Benedetti 2008; Levine, Gordon & Fields 1978; Kaptchuk et al. 2010",
  },
  {
    id: "hlth-l01-018",
    subject: S,
    topic: "sick-role",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on the sick role and illness behaviour.",
    plan: ["Parsons's sick role", "Illness behaviour", "Critique and relevance"],
    answer: `## Parsons's sick role
The sociologist Talcott Parsons described illness as a social role with rights and duties. The sick person is exempt from normal responsibilities, such as work, and is not blamed for being ill. In return, the person must want to get well and must seek competent help and cooperate with treatment.

## Illness behaviour
Mechanic used the term illness behaviour for the ways people notice, interpret and act on symptoms, such as ignoring them, self-medicating, visiting a healer or going to a doctor. It depends on how visible and disabling symptoms are, beliefs about their cause, culture, cost and access. Abnormal illness behaviour, a term from Pilowsky, describes persistent ways of responding that do not fit the medical findings.

## Critique and relevance
The sick role fits acute illness better than chronic illness, where people cannot fully recover and must manage illness for years. It also ignores stigmatised conditions such as HIV or mental illness, where people may be blamed. In India, family members often take on care duties and decisions, so the sick role is shared. The ideas remain useful for understanding delays in seeking help and the pressures patients feel.`,
    keyPoints: ["Two rights and two duties", "Illness behaviour and its influences", "Abnormal illness behaviour", "Limits for chronic and stigmatised illness", "Family role in India"],
    module: "applied/2-1",
    ref: "Parsons 1951; Mechanic 1962; Pilowsky 1969",
  },
  {
    id: "hlth-l01-019",
    subject: S,
    topic: "stress-management",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Describe evidence-based stress management techniques. Outline a stress management programme for IT employees in Bengaluru.",
    plan: ["Assessment first", "Individual techniques", "Organisational changes", "A sample programme", "Evaluation"],
    answer: `## Start with assessment
Stress management begins with understanding the sources of stress, such as workload, role ambiguity, long commutes, night shifts and family demands, and how employees appraise and cope with them. Standard measures include the Perceived Stress Scale and burnout inventories. Screening also identifies people who need clinical care for depression, anxiety or substance use.

## Individual techniques
- Psychoeducation about stress and the stress response.
- Relaxation: progressive muscle relaxation, slow breathing and the relaxation response.
- Cognitive restructuring: identifying and challenging unhelpful thoughts such as "I must never make a mistake".
- Problem-solving and time management.
- Mindfulness-based approaches such as MBSR.
- Stress inoculation training: understanding stress, building skills, then applying them to gradually harder situations.
- Lifestyle: sleep, exercise, limiting alcohol and caffeine.
- Building social support.
Reviews find that cognitive behavioural programmes give the largest effects on stress, with relaxation and mindfulness also helpful.

## Organisational changes
Individual programmes alone cannot fix poorly designed work. Organisations can reduce demands and increase control and support: realistic deadlines, clear roles, flexible hours, limits on after-hours messages, manager training and fair processes. The demand-control-support and effort-reward imbalance models explain why these matter.

## A sample programme
- Week 1: a survey of stressors and confidential screening.
- Weeks 2 to 7: six weekly 90-minute group sessions on stress, relaxation, thinking traps, problem-solving, time management, sleep and mindfulness, with home practice.
- Alongside: manager workshops on recognising distress and supportive leadership, and policy changes on meeting-free times and email limits.
- Ongoing: a confidential employee assistance service with referral for clinical care.

## Evaluation
Measure perceived stress, burnout, sleep, absenteeism and turnover before, after and at six months, compare with a waitlist group if possible, and collect feedback from employees and managers. Confidentiality must be protected so that employees trust the programme, and individual results should never be shared with managers. Programmes that rely only on individual training tend to fade, so the evaluation should also track whether the organisational changes were actually made. Results then guide the next cycle, in line with the action research approach used in organisation development.`,
    keyPoints: ["Assessment and screening", "CBT, relaxation, mindfulness and SIT", "Lifestyle and support", "Organisational interventions", "Structured sample programme", "Evaluation plan"],
    module: "applied/1-2",
    ref: "Richardson & Rothstein 2008; Meichenbaum 1985; LaMontagne et al. 2007",
  },
  {
    id: "hlth-l01-020",
    subject: S,
    topic: "caregiver-burden",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Write a short note on caregiver burden in chronic illness in India.",
    plan: ["Definition and types of burden", "Indian context", "Interventions"],
    answer: `## Caregiver burden
Caregiver burden is the physical, emotional, social and financial strain experienced by people who care for a family member with a chronic illness or disability. Objective burden includes time, lost income and disrupted routines; subjective burden is how distressing the caregiver finds it.

## The Indian context
In India, most long-term care for people with dementia, schizophrenia, cancer or stroke is given by families, often by women, with limited formal services and little financial support. Studies report high rates of depression, anxiety, poor sleep and physical health problems among caregivers, and stigma can isolate families. At the same time, many caregivers describe positive aspects, such as feeling closer to the person, a sense of duty fulfilled and spiritual meaning.

## Interventions
- Psychoeducation about the illness and its course.
- Skills training in managing behaviour problems and communication.
- Problem-solving and stress management for caregivers.
- Respite care, day centres and support groups.
- Linking families with disability schemes and community services.
Programmes for dementia carers, such as home-based training adapted for India, have reduced caregiver strain and depression.`,
    keyPoints: ["Objective and subjective burden", "Family-based care in India", "Mental and physical health effects", "Positive aspects of caregiving", "Psychoeducation, skills training and respite"],
    module: "applied/2-1",
    ref: "Chakrabarti 2011; Dias et al. 2008",
  },
];
