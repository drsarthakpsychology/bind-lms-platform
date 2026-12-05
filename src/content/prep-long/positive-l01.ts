import type { LongQA } from "@/lib/prep/long-types";

const S = "positive" as const;

export const POSITIVE_L01: LongQA[] = [
  {
    id: "pos-l01-001",
    subject: S,
    topic: "origins",
    marks: 10,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "What is positive psychology? Describe its origins and the three pillars proposed by Seligman and Csikszentmihalyi.",
    plan: ["Define the field", "Trace its roots and launch", "Explain the three pillars with examples", "Note its relation to clinical psychology"],
    answer: `## Definition
Positive psychology is the scientific study of what makes life worth living: positive experiences, strengths of character and the conditions that help individuals, groups and institutions flourish. It does not deny suffering. It argues that psychology had studied illness and damage far more than wellbeing and strengths, and that both deserve scientific attention.

## Roots
- William James wrote about healthy-mindedness and religious experience.
- Humanistic psychologists, especially Maslow and Rogers, focused on growth, self-actualisation and the fully functioning person. Maslow even used the phrase "toward a positive psychology" in the 1950s.
- Marie Jahoda argued that mental health is more than the absence of illness and listed criteria such as accurate perception of reality, autonomy, growth and environmental mastery.
- Research on subjective wellbeing by Diener, on flow by Csikszentmihalyi and on optimism by Seligman and others was already under way.
- Indian traditions, from the Upanishads and the Gita to Buddhist and yogic thought, have long discussed equanimity, contentment and the good life.

## The launch
Martin Seligman used his presidency of the American Psychological Association in 1998 to call for a positive psychology. After the Second World War, he argued, psychology had become mainly a science of healing, focused on repairing damage. In 2000, he and Csikszentmihalyi set out the agenda for the new field in a special issue of the American Psychologist.

## The three pillars
- Positive subjective experiences: wellbeing, contentment and satisfaction about the past; hope and optimism about the future; and flow and happiness in the present. Example: studying what makes everyday moments enjoyable.
- Positive individual traits: character strengths and virtues such as courage, kindness, perseverance, wisdom and the capacity for love. Example: the VIA classification of 24 character strengths.
- Positive institutions: families, schools, workplaces and communities that foster good character and wellbeing. Example: positive education programmes and supportive work cultures.

## Relation to clinical psychology
Positive psychology was meant to complement, not replace, work on disorders. Building strengths can buffer against illness, and therapies such as positive psychotherapy and wellbeing therapy combine symptom work with strength building. Critics later warned against simplistic "think positive" messages, which led to a more balanced second wave that studies how positive and negative experiences work together.`,
    keyPoints: ["Clear definition", "Humanistic and Jahoda roots", "Seligman's 1998 call and the 2000 agenda", "Three pillars with examples", "Complement to the illness model", "Mention of later balance or critique"],
    pitfalls: ["Equating positive psychology with positive thinking", "Leaving out positive institutions"],
    module: "applied/1-3",
    ref: "Seligman & Csikszentmihalyi 2000; Jahoda 1958",
  },
  {
    id: "pos-l01-002",
    subject: S,
    topic: "hedonic-eudaimonic",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Distinguish between hedonic and eudaimonic approaches to wellbeing. Describe one model of each.",
    plan: ["Philosophical roots", "Hedonic approach with Diener's model", "Eudaimonic approach with Ryff's model", "How they relate and Indian perspectives"],
    answer: `## Two traditions
The hedonic tradition, from Aristippus and later Bentham's utilitarianism, sees the good life as maximising pleasure and minimising pain. The eudaimonic tradition, from Aristotle, sees the good life as living in line with virtue and realising one's true potential, the daimon. Ryan and Deci described these as two broad perspectives in wellbeing research.

## The hedonic approach: subjective wellbeing
Ed Diener defined subjective wellbeing as people's own evaluations of their lives, made up of:
- Life satisfaction: a cognitive judgement of life as a whole, measured by the five-item Satisfaction With Life Scale.
- Positive affect: frequent pleasant emotions.
- Negative affect: infrequent unpleasant emotions, measured with scales such as the PANAS.
The approach respects people's own judgement of what makes their lives good and allows large surveys across nations.

## The eudaimonic approach: psychological wellbeing
Carol Ryff argued that wellbeing involves functioning well, and drew on Jahoda, Maslow, Rogers, Erikson and Jung to propose six dimensions:
- Self-acceptance: a positive attitude towards oneself and one's past.
- Positive relations with others: warm, trusting relationships.
- Autonomy: self-determination and resistance to social pressure.
- Environmental mastery: managing one's surroundings and daily life.
- Purpose in life: goals and a sense of direction.
- Personal growth: continued development and openness to experience.
Self-determination theory is another eudaimonic model, stressing needs for autonomy, competence and relatedness.

## How they relate
The two are correlated but distinct. A person may feel pleasure while lacking purpose, or pursue meaningful work that is often stressful. Keyes combined emotional wellbeing with psychological and social wellbeing to define flourishing. Most researchers now see wellbeing as including both feeling good and functioning well.

## Critique
Hedonic measures can be swayed by mood and response style, while eudaimonic models are criticised for imposing theorists' values on what counts as a good life. Cultural differences also matter: in many Asian settings, calm, harmony and wellbeing shared with family are valued more than excitement.

## Indian perspectives
Indian thought leans towards eudaimonic ideas, such as acting without attachment to outcomes (anasakti), equanimity (sthitaprajna) and contentment (santosha), while also valuing ananda, a deeper bliss beyond ordinary pleasure.`,
    keyPoints: ["Roots in Aristippus and Aristotle", "Diener's three components", "Ryff's six dimensions", "SDT as another eudaimonic model", "Overlap and distinction", "Cultural or Indian perspective", "One critique"],
    module: "applied/1-3",
    ref: "Ryan & Deci 2001; Diener 1984; Ryff 1989",
  },
  {
    id: "pos-l01-003",
    subject: S,
    topic: "perma",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Explain Seligman's PERMA model of wellbeing. How does it differ from his earlier Authentic Happiness theory?",
    plan: ["Authentic Happiness theory", "Why Seligman revised it", "The five PERMA elements with examples", "Measurement and critique"],
    answer: `## Authentic Happiness
In his earlier theory, Seligman said happiness could be reached by three routes: the pleasant life, built on positive emotion about the past, present and future; the engaged life, built on flow through using signature strengths; and the meaningful life, built on using strengths in the service of something larger than oneself. The topic was happiness, and the main measure was life satisfaction.

## Why he revised it
Seligman came to feel that life satisfaction mostly reflects mood at the moment of asking and that "happiness" pointed too narrowly to cheerfulness. People also pursue relationships and achievement for their own sake. In Flourish, he moved to wellbeing theory, in which wellbeing is a construct made up of several measurable elements, and the goal of positive psychology is to increase flourishing.

## The PERMA elements
Each element contributes to wellbeing, is pursued for its own sake, and is defined and measured separately.
- Positive emotion: joy, gratitude, hope, interest, love. Example: enjoying a family meal.
- Engagement: absorption and flow when strengths meet challenges. Example: a tabla player losing track of time in practice.
- Relationships: warm, supportive connections. Seligman argued that very little that is positive is solitary.
- Meaning: belonging to and serving something bigger than the self, such as family, community, religion or a cause.
- Accomplishment: achievement and mastery pursued even when they bring no pleasure or other reward. Example: a retired engineer learning a new language at 65.
Some later writers add health, making PERMA-H.

## Differences from the earlier theory
| Authentic Happiness | Wellbeing theory |
| Topic is happiness | Topic is wellbeing and flourishing |
| Measured by life satisfaction | Measured by several elements |
| Three elements | Five elements, adding relationships and accomplishment |
| Goal is more life satisfaction | Goal is more flourishing |

## Measurement and critique
The PERMA-Profiler is a brief questionnaire measuring the five elements along with health and negative emotion. Critics note that the elements are highly correlated, so they may not be truly separate, that the model adds little beyond older measures of subjective and psychological wellbeing, and that it was built from theory more than from data. It is widely used in positive education, as in schools that teach each element, and in workplaces. In India, studies suggest that relationships and family meaning are especially central, so applications need cultural adaptation.`,
    keyPoints: ["Three routes of Authentic Happiness", "Reasons for revision", "Five elements with examples", "Criteria for an element", "Table of differences", "PERMA-Profiler and critique"],
    module: "applied/1-3",
    ref: "Seligman 2002; Seligman 2011; Butler & Kern 2016; Goodman et al. 2018",
  },
  {
    id: "pos-l01-004",
    subject: S,
    topic: "swb",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss the major correlates of subjective wellbeing. Do money and circumstances make people happy?",
    plan: ["Define subjective wellbeing", "Strong correlates", "Weak correlates and the role of money", "Adaptation and set points", "Indian findings"],
    answer: `## Subjective wellbeing
Subjective wellbeing is a person's own evaluation of life, made up of life satisfaction, frequent positive affect and infrequent negative affect.

## Strong correlates
- Relationships: in Diener and Seligman's study of very happy students, all had strong, satisfying social relationships. Marriage, friendship and social support are consistently linked with wellbeing.
- Personality: extraversion and low neuroticism are among the strongest predictors, and twin studies suggest heritability of roughly 30 to 50 percent for stable wellbeing.
- Health, especially self-rated health, and having meaningful work or activity.
- Unemployment is strongly linked to lower wellbeing, and its effect persists even after re-employment.

## Weak correlates
Age, gender, education, intelligence and physical attractiveness have small links. Life satisfaction tends to dip in middle age in many countries, a U-shaped pattern, though this is debated.

## Money
- Within countries, richer people report higher life satisfaction, with the effect stronger at lower incomes, where money meets basic needs.
- Kahneman and Deaton reported that daily emotional wellbeing levelled off above a certain income, while life evaluation kept rising; later work found that feelings keep rising with income for most people, and only an unhappy minority plateau.
- Across countries, wealthier nations are happier on average, but the Easterlin paradox notes that as a nation gets richer over time, average happiness may not rise much.
- How money is spent matters: spending on experiences, on others and on buying time is linked to more happiness than buying objects.

## Adaptation and set points
Brickman's study of lottery winners and people with paralysis suggested that people adapt to circumstances, the hedonic treadmill. Later long-term studies showed that adaptation is often incomplete, for example after unemployment, disability or widowhood, and that set points can change. Circumstances therefore matter, though less than people expect, a pattern called the focusing illusion.

## Indian findings
Studies of Kolkata slum dwellers found that, despite poverty, many were satisfied with family and self, though pavement dwellers were much less satisfied. Indian studies also stress family relationships, religion and contentment as sources of wellbeing.

## Conclusion
Money and circumstances matter, especially when basic needs are unmet, but relationships, personality, health and how people spend their resources matter more for most people.`,
    keyPoints: ["Definition", "Relationships and personality as strong correlates", "Weak demographic correlates", "Income findings within and across countries", "Spending and wellbeing", "Adaptation and its limits", "Indian evidence"],
    module: "applied/1-3",
    ref: "Diener & Seligman 2002; Lucas 2007; Killingsworth 2023; Biswas-Diener & Diener 2001",
  },
  {
    id: "pos-l01-005",
    subject: S,
    topic: "broaden-build",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Explain Fredrickson's broaden-and-build theory of positive emotions and review the evidence for it.",
    plan: ["Why positive emotions needed a theory", "Broaden and build hypotheses", "Undo effect and upward spirals", "Evidence", "Limits"],
    answer: `## The puzzle
Negative emotions such as fear and anger narrow attention and prepare specific actions, fight or flight, which helps survival. Positive emotions do not seem to prompt specific actions, so it was unclear why they evolved. Barbara Fredrickson proposed that their value lies in what they do over time.

## Broaden
Positive emotions widen the momentary range of thoughts and actions. Joy creates the urge to play, interest the urge to explore, contentment the urge to savour and integrate, and love the urge to connect. In experiments, people shown films that induce joy or contentment attend more to the global features of figures and list more things they would like to do than people shown neutral or negative films.

## Build
Over time, these broadened moments build lasting personal resources:
- Physical: health and skill from play and activity.
- Intellectual: knowledge from exploration.
- Social: friendships and support.
- Psychological: resilience, optimism and a sense of purpose.
These resources remain available long after the emotion has passed and help in later difficulties.

## Undo effect and upward spirals
In the undo effect, positive emotions speed cardiovascular recovery after a stressor; participants who watched contentment or amusement films after a stressful speech task recovered faster than those who watched neutral or sad films. Positive emotion and broad-minded coping build on each other, creating upward spirals that are the opposite of the downward spirals of depression.

## Evidence
- In a field experiment, working adults who learned loving-kindness meditation showed gradual increases in daily positive emotions, which led to more mindfulness, purpose and social support and fewer symptoms of illness, which predicted higher life satisfaction and fewer depressive symptoms.
- Resilient people use positive emotions to recover from stress.
- Positive emotion is linked to creativity and problem solving.

## Limits
Some broadening effects have been hard to replicate, effect sizes are often small, and some positive emotions, such as desire, can narrow attention. A claimed precise positivity ratio of about 3 to 1 for flourishing was based on flawed mathematics and was formally withdrawn. The general idea that positive emotions build resources remains supported, but specific claims need care.

## Applications
The theory supports interventions that build frequent positive emotion, such as savouring, gratitude and loving-kindness practice, in schools, workplaces and therapy.`,
    keyPoints: ["Why a theory was needed", "Broaden hypothesis with examples", "Build hypothesis and four resource types", "Undo effect", "Upward spirals", "Loving-kindness study", "Retracted positivity ratio and other limits"],
    module: "applied/1-3",
    ref: "Fredrickson 2001; Fredrickson et al. 2008; Brown, Sokal & Friedman 2013",
  },
  {
    id: "pos-l01-006",
    subject: S,
    topic: "flow",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "What is flow? Describe its conditions and features, how it is studied, and its applications.",
    plan: ["Definition", "Conditions and features", "Challenge-skill model", "Methods and findings", "Applications and cautions"],
    answer: `## Definition
Mihaly Csikszentmihalyi described flow as a state of complete absorption in an activity, so enjoyable that people do it for its own sake. He first studied artists, rock climbers, chess players and surgeons, who described being carried by a current.

## Conditions and features
Flow tends to occur when:
- The activity has clear goals.
- It gives immediate feedback.
- The challenge is high and matched by high skill.
During flow, people report:
- Deep concentration on the task.
- Merging of action and awareness.
- A sense of control.
- Loss of self-consciousness.
- A changed sense of time, usually passing quickly.
- The activity being rewarding in itself, or autotelic.

## The challenge-skill model
When challenge and skill are both high and balanced, flow occurs. High challenge with low skill produces anxiety, low challenge with high skill produces boredom or relaxation, and low challenge with low skill produces apathy. As skills grow, challenges must grow too, so flow drives learning and complexity.

## How flow is studied
- Interviews and questionnaires about peak experiences.
- The Experience Sampling Method, in which people carry a device and, when signalled at random times, record what they are doing and how they feel.
Experience sampling found that flow was reported more often at work than in leisure, especially passive leisure such as television, yet people still wished to be elsewhere when working, the paradox of work. People who often seek challenges for their own sake are said to have an autotelic personality.

## Applications
- Education: setting tasks just beyond the student's level, with clear goals and feedback, as in Vygotsky's zone of proximal development.
- Work: designing jobs with skill variety, autonomy and feedback.
- Sport and the arts: training that matches challenge to skill.
- Therapy and rehabilitation: helping people find absorbing, meaningful activities.

## Cautions
Flow is morally neutral: people can experience it in gambling, video games or even crime, and it can lead to compulsive overuse. It is also hard to measure in the moment without interrupting it. In Indian thought, the absorption of a craftsman or musician, and the Gita's idea of action performed with full attention but without attachment to its fruits, show similar ideas.`,
    keyPoints: ["Definition and origin", "Three conditions", "Features of the state", "Challenge-skill channels", "Experience Sampling Method and paradox of work", "Applications in several settings", "Dark side of flow"],
    module: "applied/1-3",
    ref: "Csikszentmihalyi 1990; Csikszentmihalyi & LeFevre 1989",
  },
  {
    id: "pos-l01-007",
    subject: S,
    topic: "via-classification",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Describe the VIA classification of character strengths and virtues. How are strengths used in interventions?",
    plan: ["Aim and method of the project", "Six virtues and examples of strengths", "Criteria for a strength", "Signature strengths and interventions", "Critique"],
    answer: `## Aim
Peterson and Seligman wanted a classification of what is best in people, a counterpart to the diagnostic manuals of disorder. They reviewed religious and philosophical traditions across cultures, including Confucian, Hindu, Buddhist, Greek, Judaeo-Christian and Islamic texts, and found six core virtues that appear almost everywhere.

## Six virtues and 24 strengths
- Wisdom and knowledge: creativity, curiosity, judgement, love of learning, perspective.
- Courage: bravery, perseverance, honesty, zest.
- Humanity: love, kindness, social intelligence.
- Justice: teamwork, fairness, leadership.
- Temperance: forgiveness, humility, prudence, self-regulation.
- Transcendence: appreciation of beauty and excellence, gratitude, hope, humour, spirituality.

## Criteria
A quality counted as a strength if, among other criteria, it is fulfilling, morally valued in its own right, does not diminish others, has a clear opposite, is trait-like and measurable, is distinct from other strengths, is shown by role models and prodigies, and is fostered by institutions such as rituals and schools.

## Measurement and findings
The VIA Inventory of Strengths for adults and the VIA Youth Survey measure all 24. Across more than 50 countries, kindness, fairness, honesty, gratitude and judgement were most endorsed, and prudence, modesty and self-regulation least. Strengths of the heart, such as hope, zest, gratitude and love, are most strongly linked to life satisfaction.

## Signature strengths and interventions
Signature strengths are a person's top strengths that feel authentic, energising and natural to use. Interventions include:
- Identifying strengths and using a signature strength in a new way each day; in an online trial this raised happiness and reduced depression for months.
- Strengths spotting by managers and teachers.
- Strength-based counselling, building on what clients do well.
- Positive education programmes that teach strengths in schools.
Research also stresses balance: overusing a strength, such as honesty without kindness, or underusing it can cause problems, and practical wisdom helps use strengths well.

## Critique
Factor analyses do not neatly reproduce the six virtues, the list reflects the authors' choices, some strengths overlap with the Big Five, and self-report may be biased. Indian adaptations need to consider strengths valued locally, such as duty, devotion and respect for elders.`,
    keyPoints: ["Aim and cross-cultural review", "Six virtues with strengths", "Criteria for strengths", "VIA measures and global findings", "Signature strengths interventions", "Overuse and balance", "Critique"],
    module: "applied/1-3",
    ref: "Peterson & Seligman 2004; Park, Peterson & Seligman 2006; Seligman et al. 2005",
  },
  {
    id: "pos-l01-008",
    subject: S,
    topic: "hope-theory",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on Snyder's hope theory.",
    plan: ["Definition and components", "Measurement and outcomes", "Hope versus optimism and interventions"],
    answer: `## Definition
C. R. Snyder defined hope as the perceived ability to find routes to desired goals and to motivate oneself to use those routes. It has three parts:
- Goals: the targets of hopeful thinking.
- Pathways thinking, or waypower: generating plans and alternative routes, especially when blocked.
- Agency thinking, or willpower: the belief that one can start and keep going, as in "I can do this".
Pathways and agency feed each other.

## Measurement and outcomes
The Adult Hope Scale, the State Hope Scale and the Children's Hope Scale measure both components. Higher hope predicts better academic performance even after controlling for ability, better sports performance, better coping with illness and lower depression.

## Hope versus optimism and interventions
Optimism is a general expectation that good things will happen by any means, while hope includes one's own agency and planning. Hope therapy helps people set clear goals, break them into steps, plan several routes and use encouraging self-talk. For a student with strong willpower but weak pathways, the counsellor would focus on generating alternative routes and sub-goals.`,
    keyPoints: ["Goals, pathways and agency", "Hope scales", "Outcomes such as academic success", "Distinction from optimism", "Hope-based interventions"],
    module: "applied/2-2",
    ref: "Snyder 2002",
  },
  {
    id: "pos-l01-009",
    subject: S,
    topic: "explanatory-style",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "Compare dispositional optimism and explanatory style. Discuss their links with health and the concept of learned optimism.",
    plan: ["Dispositional optimism", "Explanatory style from learned helplessness", "Health and achievement findings", "Learned optimism and the ABCDE model", "Flexible optimism"],
    answer: `## Dispositional optimism
Scheier and Carver defined dispositional optimism as a general expectation that good things will happen. It is measured by the Life Orientation Test Revised. Optimists keep working towards goals because they expect success, and they use more approach coping such as planning, seeking support and positive reframing, and less denial.

## Explanatory style
Explanatory style grew out of learned helplessness research. Seligman found that dogs exposed to inescapable shocks later failed to escape when they could. The reformulated theory of 1978 added how people explain bad events:
- Internal or external: "It is my fault" versus "the paper was unusually hard".
- Stable or unstable: "It will always be this way" versus "this time".
- Global or specific: "I fail at everything" versus "I did badly in this subject".
A pessimistic style explains bad events as internal, stable and global, and is linked to depression. It is measured by the Attributional Style Questionnaire or by content analysis of written or spoken explanations.

## Health and achievement
- Optimism predicts better adjustment after surgery and cancer diagnosis, faster recovery after heart surgery and lower cardiovascular risk.
- In a study of Harvard graduates, a pessimistic explanatory style at about age 25 predicted poorer health from about age 45 onwards.
- Optimistic insurance agents sold more and stayed in the job longer.
Mechanisms include better health behaviour, active coping, more social support and lower stress reactivity.

## Learned optimism
Seligman argued that optimism can be learned by extending Ellis's ABC model:
- Adversity: the event.
- Beliefs: the automatic explanation.
- Consequences: feelings and actions.
- Disputation: questioning the belief with evidence, alternatives, implications and usefulness.
- Energisation: the change in mood and behaviour after disputing.
School programmes such as the Penn Resiliency Program teach these skills; meta-analyses show small effects on depressive symptoms that vary across settings.

## Flexible optimism
Optimism is not always helpful. Unrealistic optimism can lead people to ignore risks, and defensive pessimism helps some anxious people perform well. Seligman therefore recommended flexible optimism: use optimism when the cost of failure is low and pessimism's caution when the cost of being wrong is high, such as when a pilot checks the plane before take-off.`,
    keyPoints: ["Dispositional optimism and LOT-R", "Learned helplessness origin", "Three dimensions of explanatory style", "Health and work outcomes", "ABCDE model", "Penn Resiliency Program evidence", "Flexible optimism"],
    module: "applied/2-2",
    ref: "Scheier & Carver 1985; Abramson, Seligman & Teasdale 1978; Peterson, Seligman & Vaillant 1988; Seligman 1991",
  },
  {
    id: "pos-l01-010",
    subject: S,
    topic: "resilience-definition",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "What is resilience? Discuss protective factors and research on resilience in children and adults, with reference to India.",
    plan: ["Definition and change in view", "Key studies", "Protective factors at three levels", "Trajectories in adults", "Indian research and applications"],
    answer: `## Definition
Resilience is good adaptation in the face of significant adversity or risk. It requires two judgements: that there was real adversity, and that the person is doing well by some standard. Early research looked for special invulnerable children, but resilience is now seen as a dynamic process arising from interactions between the person and their environment, which can change over time and across areas of life.

## Key studies
- The Kauai longitudinal study followed nearly 700 children born on a Hawaiian island in 1955 for decades. About a third of the high-risk children developed into competent, caring adults, and many troubled adolescents recovered in adulthood.
- Garmezy and Rutter studied children of parents with mental illness and children facing poverty, and identified protective factors.
- Masten concluded that resilience is "ordinary magic": it arises from basic human adaptive systems working well, not from rare qualities.

## Protective factors
- Individual: easy temperament, good problem-solving, self-regulation, self-efficacy, hope and a sense of humour.
- Family: a close bond with at least one caring adult, warm and consistent parenting, and family cohesion.
- Community: good schools, mentors, safe neighbourhoods, religious and cultural groups, and access to services.
Rutter also described steeling effects, where manageable stress builds later coping, like an inoculation.

## Adults after trauma and loss
Bonanno found that the most common response to bereavement or potentially traumatic events is resilience, stable healthy functioning with only brief disruption. Other trajectories are gradual recovery, chronic distress and delayed reactions. This finding warns against routine debriefing for everyone, which can be unhelpful, and supports psychological first aid with targeted help for those who need it.

## Indian research
Studies of adolescents in urban slums and children's homes find that supportive relationships with adults, schooling, peer networks and community and religious ties are key protective factors. After disasters such as cyclones in Odisha and floods in Kerala, family and community networks and practical help predicted recovery. Collectivist values may provide support but also pressure, so both need attention.

## Applications
- Building resources in schools, such as life skills and supportive teacher relationships.
- Family strengthening and parenting programmes.
- Community action that reduces adversity itself, such as poverty and violence.
Resilience should not be used to blame individuals who struggle; reducing adversity matters as much as building coping.`,
    keyPoints: ["Definition with adversity and adaptation", "Process rather than trait", "Kauai study and ordinary magic", "Protective factors at three levels", "Steeling", "Bonanno's trajectories", "Indian studies and applications"],
    module: "applied/2-2",
    ref: "Werner & Smith 1992; Masten 2001; Rutter 2012; Bonanno 2004",
  },
  {
    id: "pos-l01-011",
    subject: S,
    topic: "ptg",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on post-traumatic growth.",
    plan: ["Definition and domains", "How growth happens", "Critiques"],
    answer: `## Definition and domains
Tedeschi and Calhoun defined post-traumatic growth as positive psychological change that comes from the struggle with highly challenging life crises. The Posttraumatic Growth Inventory measures five domains:
- Greater appreciation of life.
- Closer, warmer relationships with others.
- Increased sense of personal strength.
- Recognition of new possibilities.
- Spiritual or existential change.

## How growth happens
Growth is thought to follow when a traumatic event shatters core beliefs about the world and oneself. Deliberate rumination, trying to make sense of what happened, and support from others help rebuild a new understanding. Growth and distress often coexist, and growth does not mean the trauma was good.

## Critiques
Most studies rely on retrospective self-report, which may reflect a hope to have grown or a way of coping rather than real change. Prospective studies that measure people before and after adversity find weaker evidence of actual growth. Pushing survivors to find growth can feel invalidating, so clinicians should notice growth if it emerges, not demand it.`,
    keyPoints: ["Definition", "Five domains", "Shattered assumptions and rumination", "Coexistence with distress", "Self-report critique", "Caution in practice"],
    module: "applied/2-2",
    ref: "Tedeschi & Calhoun 2004; Frazier et al. 2009",
  },
  {
    id: "pos-l01-012",
    subject: S,
    topic: "gratitude",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on gratitude and gratitude interventions.",
    plan: ["Gratitude as emotion and trait", "Interventions and evidence", "Limits"],
    answer: `## Gratitude
Gratitude is the feeling of thankfulness that arises when one receives a benefit, especially from another person's goodwill. As a trait, measured by scales such as the GQ-6, it is linked with higher life satisfaction, optimism, prosocial behaviour and lower depression. Algoe's find, remind and bind theory says gratitude helps people find good relationship partners, remember the value of existing ones and bind more closely to them.

## Interventions and evidence
- Counting blessings: in Emmons and McCullough's study, students who wrote weekly about things they were grateful for felt more optimistic and reported fewer physical symptoms than those who wrote about hassles.
- Gratitude letters and visits: writing and delivering a letter of thanks gives a large short-term boost.
- Three good things: writing daily about what went well and why.
Meta-analyses find small benefits, similar to other active positive activities.

## Limits
Effects fade without practice, and doing the exercise too often may reduce its impact. In some cultures and situations, gratitude can bring feelings of indebtedness. Gratitude exercises are not a treatment for severe depression, which needs assessment and evidence-based care.`,
    keyPoints: ["Emotion and trait", "Find, remind and bind", "Counting blessings study", "Gratitude visit and three good things", "Small effects", "Limits and cultural issues"],
    module: "applied/1-3",
    ref: "Emmons & McCullough 2003; Algoe 2012; Davis et al. 2016",
  },
  {
    id: "pos-l01-013",
    subject: S,
    topic: "ppi-meta",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "What are positive psychology interventions? Critically review the evidence for their effectiveness.",
    plan: ["Definition", "Main types with examples", "Meta-analytic evidence", "What makes them work", "Criticisms and responsible use"],
    answer: `## Definition
Positive psychology interventions (PPIs) are intentional activities or treatments aimed at increasing positive feelings, behaviours or thoughts, rather than only reducing symptoms. Sin and Lyubomirsky defined them by their aim of cultivating wellbeing through positive feelings, cognitions and behaviours.

## Main types
- Gratitude: counting blessings, gratitude letters and visits.
- Kindness: doing acts of kindness or spending money on others.
- Strengths: identifying and using signature strengths in new ways.
- Optimism and hope: writing about one's best possible self, hope therapy.
- Savouring and mindfulness: noticing and prolonging good experiences.
- Meaning: writing about values and life stories.
- Multi-component programmes: positive psychotherapy, wellbeing therapy, positive education.

## Meta-analytic evidence
- An early meta-analysis found that PPIs increased wellbeing and reduced depressive symptoms with moderate effects.
- A later, stricter meta-analysis that included only randomised trials found smaller effects, about small for wellbeing and depression, and noted many low-quality studies.
- Reviews of individual activities, such as gratitude, show small effects similar to other active control tasks.
- Effects are larger for people with some depressive symptoms, for longer interventions and for individual rather than self-help formats.

## What makes them work
Lyubomirsky's research suggests that person-activity fit, variety, timing, motivation and effort matter. Doing five kindnesses in one day helped more than spreading them across a week. Activities chosen by the person and done with real engagement work best.

## Criticisms
- Many studies are small, short and rely on self-report, with possible publication bias.
- Active controls are often weak, so expectancy effects may explain part of the benefit.
- Most research comes from Western samples; some exercises, such as gratitude letters, work differently in Asian cultures.
- Pushing positivity can feel invalidating to people in pain.

## Responsible use
PPIs are useful as low-cost, low-risk additions to wellbeing programmes and therapy, especially for mild problems. They should not replace assessment and treatment for serious mental illness, and anyone showing suicide risk needs urgent care. Programmes for Indian schools and workplaces should be culturally adapted and properly evaluated.`,
    keyPoints: ["Definition", "Main types with examples", "Early versus stricter meta-analyses", "Moderators of effect", "Person-activity fit", "Methodological and cultural critiques", "Responsible use with safety"],
    module: "applied/2-2",
    ref: "Sin & Lyubomirsky 2009; Bolier et al. 2013; White, Uttl & Holder 2019; Lyubomirsky & Layous 2013",
  },
  {
    id: "pos-l01-014",
    subject: S,
    topic: "criticisms",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester"],
    question: "Critically evaluate positive psychology. Describe the 'second wave' of positive psychology.",
    plan: ["Contributions", "Main criticisms", "Second wave ideas", "Third wave and conclusion"],
    answer: `## Contributions
Positive psychology brought scientific attention to wellbeing, strengths and flourishing, developed measures such as the SWLS, PANAS and VIA survey, produced interventions for schools, workplaces and therapy, and encouraged the view that mental health is more than the absence of illness.

## Main criticisms
- Positive versus negative is a false split: emotions such as anger and sadness can be useful, and positive states such as excessive optimism can harm.
- Individualism: the field focused on individual change and neglected social causes such as poverty, discrimination and unemployment, so it can blame people for their unhappiness.
- Cultural bias: much early work used Western, educated samples, and ideas of happiness as excitement and self-expression do not fit many cultures. In India, wellbeing is often relational, calm and linked to duty.
- Methodological problems: heavy reliance on self-report, small samples and over-claimed findings, such as the retracted positivity ratio and doubts about some grit and mindset effects.
- Commercialisation: popular books and courses promise quick happiness, blurring science and self-help.
- Toxic positivity: pressure to stay positive can make people hide distress, and suppressing feelings is linked to worse outcomes.

## The second wave
In response, writers such as Paul Wong and Lomas and Ivtzan described a second wave, sometimes called PP 2.0, which:
- Studies the dialectics of positive and negative, recognising that wellbeing often involves both.
- Values meaning, acceptance and growth through suffering, drawing on Frankl's tragic optimism: saying yes to life despite pain, guilt and death.
- Explores how negative states can be helpful, such as guilt prompting repair, and how positive ones can harm.
- Pays more attention to culture and context.
Existential positive psychology, mindfulness and acceptance-based approaches fit here.

## The third wave
Some authors now describe a third wave that moves beyond the individual to groups, organisations, cultures and whole systems, using more disciplines and methods, including qualitative and systems approaches.

## Conclusion
Positive psychology has matured from an early, sometimes simplistic focus on positivity into a broader science of wellbeing that includes suffering, culture and society. Its value depends on rigorous methods and on avoiding the message that people can simply think their way out of social and economic hardship.`,
    keyPoints: ["Contributions", "At least four criticisms", "Toxic positivity", "Second wave and dialectics", "Tragic optimism", "Third wave", "Balanced conclusion"],
    module: "applied/2-2",
    ref: "Lazarus 2003; Wong 2011; Lomas & Ivtzan 2016; Lomas et al. 2021",
  },
  {
    id: "pos-l01-015",
    subject: S,
    topic: "indian-wellbeing",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss Indian perspectives on wellbeing and their relevance for positive psychology.",
    plan: ["Indian view of the good life", "Key concepts", "Research by Indian psychologists", "Relevance and cautions"],
    answer: `## The Indian view of the good life
Indian philosophical traditions describe wellbeing less as pleasure and more as inner balance, self-realisation and harmony with others and the world. The purusharthas, the four aims of life, are dharma (righteous duty), artha (wealth and security), kama (pleasure) and moksha (liberation), suggesting a balanced life in which pleasure and wealth are pursued within duty.

## Key concepts
- Anasakti: from the Gita, acting with full effort but without attachment to outcomes. Pande and Naidu developed a measure and found that people high in anasakti reported less stress and greater equanimity.
- Sthitaprajna: the person of steady wisdom, unshaken by gain or loss, pleasure or pain, and free of craving, fear and anger.
- Nishkama karma: selfless action without desire for its fruits.
- Santosha: contentment, one of the niyamas in Patanjali's Yoga Sutras, said to bring the highest happiness.
- The three gunas: sattva (clarity and calm), rajas (activity and passion) and tamas (inertia), used in personality and wellbeing research; sattva is linked with wellbeing.
- Ananda: a deep bliss beyond ordinary pleasure, as in the idea of sat-chit-ananda.
- Ayurveda's swastha: health as balance of bodily elements together with a pleased self, senses and mind.
- Lokasangraha and seva: acting for the welfare of the world and service to others.

## Research
Indian psychologists have built scales for anasakti and the gunas, studied yoga and meditation, and shown that family relationships, religion and contentment are central to wellbeing in Indian samples. Studies of the poor in Kolkata found satisfaction with family and self despite hardship. The Delhi Happiness Curriculum uses mindfulness, stories and reflection in schools.

## Relevance for positive psychology
- Indian ideas anticipated concepts such as equanimity, mindfulness, acceptance, meaning and self-transcendence, now studied in the second wave.
- They emphasise relational and calm forms of happiness, which can correct an overly individualistic, excitement-focused model.
- They offer practices, such as yoga and meditation, with growing evidence.

## Cautions
Concepts must be defined clearly and tested empirically, not simply asserted. Ideas such as accepting fate can sometimes discourage action against injustice or delay treatment. Measures developed in one region or class may not fit India's diversity. The best approach combines traditional insight with rigorous research.`,
    keyPoints: ["Purusharthas", "Anasakti with research", "Sthitaprajna and nishkama karma", "Santosha and the gunas", "Indian research findings", "Links to second-wave ideas", "Cautions about testing and misuse"],
    module: "foundations/3-3",
    ref: "Pande & Naidu 1992; Sinha 1990; Bhagavad Gita ch. 2; Yoga Sutras 2.32",
  },
  {
    id: "pos-l01-016",
    subject: S,
    topic: "mindfulness-wellbeing",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on mindfulness and wellbeing.",
    plan: ["Definition and roots", "Measures and programmes", "Evidence and cautions"],
    answer: `## Definition and roots
Jon Kabat-Zinn defined mindfulness as paying attention in a particular way: on purpose, in the present moment and non-judgementally. It comes from Buddhist meditation, especially the practice of sati, and has parallels in yogic traditions. Thoughts and feelings are noticed and allowed to pass, rather than pushed away or followed.

## Measures and programmes
Brown and Ryan's Mindful Attention Awareness Scale measures attention to the present, and the Five Facet Mindfulness Questionnaire measures observing, describing, acting with awareness, non-judging and non-reactivity. Programmes include Mindfulness-Based Stress Reduction, an eight-week course originally for chronic pain, and Mindfulness-Based Cognitive Therapy, which helps prevent relapse in recurrent depression.

## Evidence and cautions
Meta-analyses show moderate benefits for stress, anxiety and depression and improvements in wellbeing, with effects similar to other active treatments. Mindfulness may work through reduced rumination, emotion regulation and decentring, seeing thoughts as passing events. Some people, especially those with severe trauma or psychosis, may find intensive meditation distressing, so programmes need trained teachers and screening.`,
    keyPoints: ["Kabat-Zinn's definition", "Roots in Buddhist and yogic practice", "MAAS and FFMQ", "MBSR and MBCT", "Evidence and mechanisms", "Cautions"],
    module: "applied/1-3",
    ref: "Kabat-Zinn 1994; Brown & Ryan 2003; Khoury et al. 2015",
  },
  {
    id: "pos-l01-017",
    subject: S,
    topic: "self-compassion",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on self-compassion and how it differs from self-esteem.",
    plan: ["Neff's three components", "Contrast with self-esteem", "Evidence and interventions"],
    answer: `## Neff's three components
Kristin Neff describes self-compassion as treating oneself with the same kindness one would show a good friend in times of failure or pain. It has three parts, each with an opposite:
- Self-kindness rather than harsh self-judgement.
- Common humanity, seeing one's struggles as part of shared human experience, rather than isolation.
- Mindfulness, holding painful feelings in balanced awareness, rather than over-identifying with them.

## Contrast with self-esteem
Self-esteem is an evaluation of one's worth, which often depends on success and on comparing well with others. It drops after failure and is linked to defensiveness and narcissism at high levels. Self-compassion does not require feeling better than others, so it offers more stable self-worth when things go wrong.

## Evidence and interventions
Self-compassion is linked with lower anxiety and depression, less rumination and perfectionism, greater motivation to improve after failure and better wellbeing. The Self-Compassion Scale measures it. Programmes such as Mindful Self-Compassion and compassion-focused therapy teach it and show benefits. For students in high-pressure settings, self-compassion can reduce the shame that follows poor results.`,
    keyPoints: ["Three components and opposites", "Definition of self-esteem", "Stability of self-compassion", "Links with wellbeing and motivation", "Interventions"],
    module: "applied/1-3",
    ref: "Neff 2003; Neff & Vonk 2009",
  },
  {
    id: "pos-l01-018",
    subject: S,
    topic: "money-happiness",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on the relationship between money and happiness.",
    plan: ["Within and across countries", "The Easterlin paradox", "How spending matters"],
    answer: `## Within and across countries
Within a country, people with higher incomes report higher life satisfaction on average, with the strongest effect at low incomes, where money meets basic needs and provides security. Across countries, richer nations have higher average life evaluations on the Cantril ladder.

## The Easterlin paradox
Richard Easterlin noted that as a nation's income rises over time, average happiness may not rise much. Explanations include adaptation, rising expectations and social comparison, since relative income matters. The paradox is debated, as some long-term data show modest rises.

## How spending matters
- Experiential purchases, such as trips, bring more lasting happiness than material ones, because they become part of identity and stories and are shared.
- Spending on others, prosocial spending, raises happiness more than spending on oneself.
- Buying time, such as paying for help with chores, is linked to greater life satisfaction.
- Materialistic values, placing money and possessions at the centre of life, are linked with lower wellbeing.
So money helps, especially for the poor, but how it is valued and spent matters greatly.`,
    keyPoints: ["Within-country link stronger at low incomes", "Across-country differences", "Easterlin paradox and explanations", "Experiential and prosocial spending", "Buying time", "Materialism"],
    module: "applied/1-3",
    ref: "Easterlin 1974; Van Boven & Gilovich 2003; Dunn, Aknin & Norton 2008; Whillans et al. 2017",
  },
  {
    id: "pos-l01-019",
    subject: S,
    topic: "arousal-performance",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss theories of the relationship between arousal, anxiety and sports performance.",
    plan: ["Drive theory", "Inverted-U hypothesis", "Multidimensional anxiety theory", "Catastrophe model, IZOF and reversal theory", "Applications"],
    answer: `## Drive theory
Hull's drive theory, applied to sport, predicted that performance rises in a straight line with arousal, because arousal strengthens the dominant response. This fits well-learned simple skills, but it fails for beginners and for fine skills, where high arousal often harms performance.

## The inverted-U hypothesis
Based on Yerkes and Dodson, the inverted U says performance rises with arousal up to an optimal point and then falls. The optimal level is lower for complex, fine skills, such as archery, shooting and putting, and higher for simple strength skills, such as weightlifting. It is intuitive but does not explain why performance sometimes collapses suddenly or why individuals differ.

## Multidimensional anxiety theory
Martens and colleagues separated competitive anxiety into:
- Cognitive anxiety, worry, predicted to lower performance in a straight line.
- Somatic anxiety, bodily arousal, predicted to follow an inverted U.
- Self-confidence, predicted to raise performance.
These are measured with the Competitive State Anxiety Inventory 2. Support has been mixed.

## Later models
- Hardy's catastrophe model: when cognitive anxiety is low, arousal relates to performance in an inverted U; when worry is high, rising arousal past a point causes a sudden, large drop, and recovery needs arousal to fall well below the point of collapse. This explains choking in a badminton final.
- Hanin's individual zones of optimal functioning: each athlete has a personal band of anxiety in which they perform best, which may be low or high, so coaches should find each athlete's zone.
- Apter's reversal theory: the same high arousal feels like excitement in a playful state and anxiety in a serious, goal-focused state, and athletes can switch between them.
- Interpretation also matters: athletes who see their symptoms as helpful, a facilitative interpretation, tend to perform better than those who see them as debilitating.

## Applications
- Teach athletes to assess their own optimal states.
- Use relaxation, breathing and centring to lower arousal for fine skills, and psyching-up routines for strength tasks.
- Use cognitive strategies, such as self-talk and reappraisal, to manage worry and reinterpret arousal as readiness.
- Build pre-performance routines and simulation training to reduce choking.
For example, an Indian shooter might use slow breathing and a fixed routine, while a kabaddi raider might use energising cues before a raid.`,
    keyPoints: ["Drive theory and its limits", "Inverted U and task complexity", "Cognitive versus somatic anxiety", "Catastrophe model", "IZOF", "Reversal theory and interpretation", "Practical applications"],
    module: "applied/3-3",
    ref: "Martens et al. 1990; Hardy 1990; Hanin 2000; Apter 1982; Jones 1995",
  },
  {
    id: "pos-l01-020",
    subject: S,
    topic: "emotional-intelligence",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on models of emotional intelligence.",
    plan: ["Ability model", "Mixed and trait models", "Evidence and criticism"],
    answer: `## Ability model
Mayer and Salovey defined emotional intelligence as the ability to perceive, use, understand and manage emotions. These four branches are measured by the MSCEIT, a test with better and worse answers, similar to an intelligence test. Ability emotional intelligence correlates modestly with general intelligence and agreeableness.

## Mixed and trait models
- Goleman's mixed model, popularised in his book, includes self-awareness, self-regulation, motivation, empathy and social skills, mixing abilities with personality traits and competencies.
- Bar-On's model emphasises emotional and social competencies measured by the EQ-i.
- Petrides's trait emotional intelligence sees it as emotion-related self-perceptions at the lower levels of personality, measured by the TEIQue.

## Evidence and criticism
Emotional intelligence predicts job performance, leadership and wellbeing to some degree, especially in jobs with high emotional demands. However, mixed and trait measures overlap heavily with the Big Five, so they may add little new, and popular claims that emotional intelligence matters more than IQ are exaggerated. Ability measures have their own problems with scoring correct answers for emotions, which can vary across cultures.`,
    keyPoints: ["Four branches of the ability model", "MSCEIT", "Goleman's mixed model", "Trait EI and TEIQue", "Overlap with personality", "Exaggerated popular claims"],
    module: "applied/1-3",
    ref: "Mayer & Salovey 1997; Goleman 1995; Petrides & Furnham 2001; Joseph & Newman 2010",
  },
];
