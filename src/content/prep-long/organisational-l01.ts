import type { LongQA } from "@/lib/prep/long-types";

const S = "organisational" as const;

export const ORGANISATIONAL_L01: LongQA[] = [
  {
    id: "org-l01-001",
    subject: S,
    topic: "hawthorne",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Describe the Hawthorne studies and their contribution to organisational psychology. How have they been criticised?",
    plan: ["Setting and phases", "Key findings", "The human relations movement", "Later critiques"],
    answer: `## Setting
The Hawthorne studies were carried out at the Western Electric Company's Hawthorne works near Chicago from 1924 to 1932. Researchers, later led by Elton Mayo, Fritz Roethlisberger and William Dickson, began by testing scientific management ideas about how physical conditions affect output.

## The phases
- Illumination studies: lighting was raised and lowered for test groups. Output rose in both test and control groups, and even when light was dimmed sharply, so lighting alone could not explain productivity.
- Relay assembly test room: a small group of women assembling telephone relays had changes in rest pauses, hours and pay. Output rose over most changes, even when earlier conditions were restored. Researchers credited the special attention, friendly supervision and group cohesion.
- Interview programme: over 20,000 employees were interviewed, revealing that feelings, attitudes and social relations at work shaped behaviour.
- Bank wiring observation room: men wiring telephone switchboards were observed. The group set informal norms for a fair day's work and pressured "rate busters" and "chiselers" to conform, restricting output despite a group incentive.

## Contributions
- The studies shifted attention from physical conditions to social and psychological factors, launching the human relations movement.
- They highlighted informal groups, norms, supervision style and employee attitudes.
- They gave the name to the Hawthorne effect, a change in behaviour because people know they are being studied, which researchers still control for.
- They led to later work on leadership, job satisfaction, participation and group dynamics, influencing McGregor and others.

## Critiques
- Methods were weak by modern standards: very small groups, no proper controls, and changing many factors at once.
- In the relay room, two workers were replaced partway through with more productive ones, and the Depression and pay incentives may explain the rises.
- Reanalyses of the original data suggest the evidence for a strong attention effect is weaker than the legend.
- Critics argued that the human relations approach could manipulate workers into contentment without changing pay or power.

## Conclusion
Despite their flaws, the studies changed how organisations think about people at work, and the lesson that social factors matter remains central to organisational psychology.`,
    keyPoints: ["Setting and researchers", "Four phases with findings", "Bank wiring and informal norms", "Human relations movement", "Hawthorne effect", "Methodological critiques"],
    module: "applied/1-4",
    ref: "Roethlisberger & Dickson 1939; Carey 1967; Levitt & List 2011",
  },
  {
    id: "org-l01-002",
    subject: S,
    topic: "herzberg",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Compare Maslow's need hierarchy and Herzberg's two-factor theory as explanations of work motivation. Evaluate both.",
    plan: ["Maslow's hierarchy at work", "Herzberg's method and two factors", "Comparison", "Evaluation of each", "Practical lessons"],
    answer: `## Maslow's hierarchy
Maslow proposed five levels of needs: physiological, safety, belongingness, esteem and self-actualisation. Lower needs must be largely met before higher needs motivate, and a satisfied need no longer motivates. At work, pay and safe conditions meet lower needs, teams meet belonging, recognition meets esteem, and challenging, creative work allows self-actualisation.

## Herzberg's two-factor theory
Herzberg used the critical incident method, asking about 200 engineers and accountants to describe times they felt exceptionally good or bad about their jobs.
- Motivators, intrinsic to the work, such as achievement, recognition, the work itself, responsibility and advancement, produced satisfaction.
- Hygiene factors, in the context of the work, such as company policy, supervision, salary, interpersonal relations and working conditions, produced dissatisfaction when poor but did not motivate when good.
So satisfaction and dissatisfaction are separate dimensions, and the opposite of satisfaction is no satisfaction. He recommended job enrichment.

## Comparison
| Maslow | Herzberg |
| A single hierarchy of five needs | Two separate sets of factors |
| Based on clinical observation | Based on interviews about work incidents |
| Lower needs correspond to hygiene factors | Hygiene prevents dissatisfaction |
| Esteem and self-actualisation are higher needs | Motivators drive satisfaction |
Both are content theories, explaining what motivates rather than how motivation works.

## Evaluation
- Maslow: intuitive and influential, but reviews find little support for a fixed order of five levels; people pursue several needs at once, and the order varies with culture. In collectivist settings, belonging and family security may rank higher.
- Herzberg: popular and led to job enrichment, but the critical incident method invites self-serving bias, since people credit themselves for good events and blame the context for bad ones. Other methods often fail to replicate the two separate factors, and pay can act as a motivator for some workers, especially in lower-income settings.

## Practical lessons
Both theories suggest that fair pay and good conditions are necessary but not enough, and that meaningful, responsible, recognised work matters for motivation. Modern approaches such as the job characteristics model and self-determination theory build on these ideas with stronger evidence.`,
    keyPoints: ["Five needs and prepotency", "Herzberg's method", "Motivators and hygiene factors", "Separate dimensions", "Comparison table", "Critiques of both", "Practical lessons"],
    module: "applied/1-4",
    ref: "Maslow 1943; Herzberg 1959; Wahba & Bridwell 1976; House & Wigdor 1967",
  },
  {
    id: "org-l01-003",
    subject: S,
    topic: "vroom",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester"],
    question: "Explain Vroom's expectancy theory of motivation with an example. How can managers apply it?",
    plan: ["Process theory background", "Three components and the formula", "Worked example", "Applications", "Evaluation"],
    answer: `## Background
Vroom's expectancy theory is a process theory: it explains how people decide how much effort to put into a task, by thinking about the outcomes of their effort. People are seen as rational choosers who act to obtain outcomes they value.

## Components
- Expectancy (E): the belief that effort will lead to performance. "If I work harder, will I reach the target?" It ranges from 0 to 1.
- Instrumentality (I): the belief that performance will lead to outcomes. "If I reach the target, will I get the bonus?" It ranges from 0 to 1.
- Valence (V): how much the person values the outcome, from negative to positive.
Motivational force is the product: M = E × I × V. Because the terms multiply, if any one is zero, motivation is zero.

## Worked example
A sales executive in Ahmedabad is offered a foreign trip for top sales.
- She believes extra effort can raise her sales, so expectancy is high, say 0.8.
- But last year the trip went to the manager's favourite, so instrumentality is low, say 0.2.
- She does not like travelling away from her young child, so valence is low.
Her motivation will be low even though she is capable. A colleague who trusts the system and wants the trip will be highly motivated.

## Applications for managers
- Raise expectancy: train staff, give resources, set achievable goals and build confidence.
- Raise instrumentality: link rewards clearly and fairly to performance, keep promises and make the process transparent.
- Raise valence: offer rewards that employees actually value, such as flexible time, learning or recognition, rather than assuming everyone wants the same.
- Check all three, because a weakness in any one can cancel the others.

## Evaluation
- Strengths: explains individual differences in motivation, has good support for each component, and gives clear practical guidance.
- Limitations: assumes people calculate rationally, while much behaviour is habitual or emotional; the multiplication rule is not well supported, as additive models often predict as well; and it is hard to measure valence for many outcomes.
Porter and Lawler extended the model by adding ability, role perceptions and the link from performance to satisfaction through rewards seen as fair.`,
    keyPoints: ["Process theory", "Expectancy, instrumentality, valence", "Multiplicative formula", "Worked example", "Manager actions for each component", "Critique", "Porter and Lawler extension"],
    module: "applied/1-4",
    ref: "Vroom 1964; Van Eerde & Thierry 1996; Porter & Lawler 1968",
  },
  {
    id: "org-l01-004",
    subject: S,
    topic: "equity",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on Adams's equity theory.",
    plan: ["The comparison", "Reactions to inequity", "Evaluation"],
    answer: `## The comparison
Adams proposed that employees compare the ratio of their outcomes, such as pay, recognition and promotion, to their inputs, such as effort, skill, education and time, with the ratio of a comparison person. Equity exists when the ratios match. A nurse in Kochi who learns that a less experienced new nurse earns more will feel underpaid.

## Reactions to inequity
Inequity creates tension that people try to reduce by:
- Changing inputs, such as working less.
- Changing outcomes, such as asking for a raise.
- Distorting perceptions of their own or the other's inputs or outcomes.
- Changing the comparison person.
- Leaving the job.
Underpayment produces anger, and overpayment can produce guilt, though people tolerate overpayment more easily.

## Evaluation
Research supports reactions to underpayment more strongly than to overpayment. Equity sensitivity varies: benevolents tolerate getting less, while entitleds want more. The theory led to the wider study of organisational justice, which adds procedural and interactional fairness to the distributive fairness Adams described.`,
    keyPoints: ["Outcome-input ratios", "Comparison other", "Ways of reducing inequity", "Under and overpayment", "Equity sensitivity", "Link to organisational justice"],
    module: "applied/1-4",
    ref: "Adams 1965; Huseman, Hatfield & Miles 1987",
  },
  {
    id: "org-l01-005",
    subject: S,
    topic: "goal-setting",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss Locke and Latham's goal-setting theory, its mechanisms, moderators and limitations.",
    plan: ["Core findings", "Mechanisms", "Moderators", "Learning goals and the dark side", "Applications"],
    answer: `## Core findings
Locke and Latham's goal-setting theory, built from hundreds of studies, states that specific, difficult goals lead to higher performance than easy goals, vague goals or the instruction to "do your best". The relationship between goal difficulty and performance is roughly linear, as long as the person is committed and able.

## Mechanisms
Goals improve performance by:
- Directing attention to goal-relevant activities.
- Energising effort, with harder goals producing more effort.
- Increasing persistence over time.
- Prompting people to discover and use task strategies.

## Moderators
- Goal commitment: goals work only if people accept them. Commitment rises with self-efficacy, the importance of the goal and participation or a convincing explanation.
- Feedback: people need information about progress.
- Task complexity: effects are smaller for complex tasks.
- Ability and resources: goals beyond ability lower performance.
- Self-efficacy: confident people set higher goals and respond better to setbacks.

## Learning goals and the dark side
On complex, new tasks where people lack knowledge, specific performance goals can hurt by causing rushed, rigid strategies. Learning goals, such as discovering effective methods, work better in this phase. Very narrow or extreme goals can encourage unethical behaviour, such as mis-selling to meet sales targets, neglect of what is not measured, and excessive risk-taking.

## Applications
- Management by objectives, where managers and employees agree measurable goals and review progress.
- SMART goals: specific, measurable, achievable, relevant and time-bound.
- Combining goals with feedback, coaching and fair rewards.
- Setting balanced goals for quality, ethics and learning, not only output.
In an Indian sales team told to "do your best", setting a specific, challenging, agreed target with weekly feedback and a plan for difficult customers would be expected to raise performance.

## Evaluation
Goal setting is one of the best-supported theories in organisational psychology, but it says less about where goals come from, how multiple goals compete, and the long-term effects of chasing targets.`,
    keyPoints: ["Specific difficult goals beat do your best", "Four mechanisms", "Commitment and feedback", "Task complexity and ability", "Learning goals", "Unethical side effects", "Applications"],
    module: "applied/1-4",
    ref: "Locke & Latham 1990; 2002; Seijts & Latham 2001; Ordóñez et al. 2009",
  },
  {
    id: "org-l01-006",
    subject: S,
    topic: "jcm",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Explain Hackman and Oldham's job characteristics model and its use in job redesign.",
    plan: ["Five core dimensions", "Critical psychological states and outcomes", "Motivating potential score and moderators", "Redesign methods with an example", "Evaluation"],
    answer: `## Five core job dimensions
- Skill variety: the range of skills and talents a job requires.
- Task identity: doing a whole, identifiable piece of work from start to finish.
- Task significance: the job's impact on other people's lives.
- Autonomy: freedom and discretion in scheduling and methods.
- Feedback: direct information from the job itself about performance.

## Critical psychological states and outcomes
- Skill variety, task identity and task significance create experienced meaningfulness of the work.
- Autonomy creates experienced responsibility for outcomes.
- Feedback creates knowledge of results.
These states lead to high internal work motivation, satisfaction with growth, general job satisfaction and work effectiveness, and to lower absenteeism and turnover.

## Motivating potential score and moderators
MPS = (skill variety + task identity + task significance) ÷ 3 × autonomy × feedback. Because autonomy and feedback multiply, a job with no autonomy or no feedback has low motivating potential however meaningful it is. The effects are strongest for employees with high growth need strength, knowledge and skill, and satisfaction with context factors such as pay and supervision. The Job Diagnostic Survey measures the dimensions.

## Redesign methods
- Combine tasks to increase variety and identity.
- Form natural work units, giving responsibility for a client group.
- Establish client relationships, so workers see their impact.
- Vertical loading: give planning, checking and decision authority.
- Open feedback channels.
Example: in a call centre in Gurugram, agents read a fixed script, never learn what happens to complaints and are not allowed to solve problems. Redesign could let agents own cases from start to resolution, use judgement within guidelines, hear outcomes from customers and see their own performance data.

## Evaluation
Meta-analyses support links between the core dimensions and satisfaction and motivation, with weaker links to performance. The critical psychological states are less well supported as mediators, and the multiplicative MPS formula is no better than adding the dimensions. The model neglects social aspects of work, which later models such as job crafting and work design research add.`,
    keyPoints: ["Five dimensions defined", "Three psychological states", "Outcomes", "MPS formula and multiplication", "Growth need strength", "Redesign principles with example", "Evidence and limits"],
    module: "applied/1-4",
    ref: "Hackman & Oldham 1976; 1980; Humphrey, Nahrgang & Morgeson 2007",
  },
  {
    id: "org-l01-007",
    subject: S,
    topic: "leadership-theories",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester"],
    question: "Trace the development of leadership theories from trait approaches to contingency models.",
    plan: ["Trait approach", "Behavioural approaches", "Contingency models", "Comparison and current view"],
    answer: `## Trait approach
The earliest research asked what personal qualities separate leaders from non-leaders, the so-called great man approach. Studies examined intelligence, height, self-confidence, dominance and many other traits. In 1948 Stogdill reviewed the evidence and concluded that no single set of traits made someone a leader in every situation, since the traits needed depended on the setting. This shifted attention to behaviour. Later meta-analyses revived traits in a more modest form: extraversion, conscientiousness and openness from the Big Five, and intelligence, are moderately linked to leader emergence and effectiveness. Self-monitoring predicts who emerges as a leader in new groups.

## Behavioural approaches
Researchers then studied what effective leaders do.
- Lewin, Lippitt and White studied boys' clubs led in autocratic, democratic and laissez-faire styles. Democratic leadership produced the most satisfaction and continued work without the leader, autocratic leadership produced hostility or dependence, and laissez-faire produced the least productive groups.
- The Ohio State studies identified two independent dimensions: initiating structure, organising roles and tasks, and consideration, showing respect and concern.
- The Michigan studies identified job-centred and employee-centred leadership, and found employee-centred leaders often had more productive groups.
- Blake and Mouton's Managerial Grid plotted concern for production against concern for people and recommended 9,9 team management.
Behavioural approaches assumed there was one best style, but results varied across situations.

## Contingency models
- Fiedler's contingency model measured style with the Least Preferred Co-worker scale. Task-oriented, low-LPC leaders did best when situational control was very high or very low, and relationship-oriented leaders did best in moderate control. Situational control depends on leader-member relations, task structure and position power. Because style was seen as fixed, Fiedler advised matching the leader to the situation.
- Hersey and Blanchard's situational leadership matched telling, selling, participating and delegating styles to follower readiness, meaning ability and willingness.
- House's path-goal theory said leaders should provide what is missing to help followers reach goals: directive leadership for ambiguous tasks, supportive leadership for dull or stressful tasks, participative leadership for involved followers, and achievement-oriented leadership for challenging work.
- The Vroom-Yetton-Jago normative model advised how much to involve subordinates in decisions, depending on the importance of quality and commitment and whether followers share goals.
- Kerr and Jermier's substitutes for leadership showed that experience, professional norms and intrinsically satisfying tasks can replace or neutralise leader behaviour.

## Comparison
| Approach | Key question | Main limitation |
| Trait | Who is a leader? | Ignores situation |
| Behavioural | What do leaders do? | Assumes one best style |
| Contingency | What works where? | Complex and inconsistent support |

## Current view
Later approaches, such as leader-member exchange, transformational, authentic, servant and shared leadership, build on these foundations. In India, Sinha's nurturant-task model is a contingency idea suited to high power distance settings, in which care is given in return for task performance, with a move towards participation as subordinates mature. Most researchers now combine traits, behaviours and situations, and see leadership as a relationship and process rather than a property of one person.`,
    keyPoints: ["Great man and trait research", "Stogdill's critique and later meta-analyses", "Lewin's styles", "Ohio State and Michigan dimensions", "Managerial Grid", "Fiedler, situational leadership and path-goal theory", "Normative model and substitutes", "Indian nurturant-task model"],
    module: "applied/1-4",
    ref: "Stogdill 1948; Judge et al. 2002; Fiedler 1967; House 1971; Hersey & Blanchard 1988; Sinha 1980",
  },
  {
    id: "org-l01-008",
    subject: S,
    topic: "transformational",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Distinguish transformational from transactional leadership. Discuss the evidence and Indian applications.",
    plan: ["Burns and Bass", "Transactional components", "Four Is of transformational leadership", "Full-range model and evidence", "Indian examples and cautions"],
    answer: `## Origins
James MacGregor Burns contrasted transactional leaders, who exchange rewards for compliance, with transforming leaders, who raise followers' motivation and morality. Bernard Bass developed these ideas into the full-range leadership model and the Multifactor Leadership Questionnaire.

## Transactional leadership
- Contingent reward: agreeing goals and rewarding their achievement.
- Active management by exception: watching for errors and correcting them early.
- Passive management by exception: stepping in only after serious problems arise.
Laissez-faire, the absence of leadership, sits at the bottom of the range.

## Transformational leadership: the four Is
- Idealised influence: being a trusted role model with high ethical standards.
- Inspirational motivation: communicating an appealing vision and high expectations.
- Intellectual stimulation: encouraging followers to question assumptions and find new solutions.
- Individualised consideration: coaching and caring for each follower's needs.
Bass argued that transformational leadership augments transactional leadership: it adds motivation beyond what exchanges alone produce.

## Evidence
- Meta-analyses link transformational leadership with follower satisfaction, motivation and performance, and contingent reward is also strongly effective. Passive management by exception and laissez-faire are linked with poor outcomes.
- A field experiment trained bank managers in transformational leadership; their subordinates showed more commitment and the branches better financial results.
- Effects work partly through followers' trust, identification, self-efficacy and sense of meaning.

## Indian applications and examples
A district hospital head in Odisha who shares a vision of no maternal deaths, challenges staff to improve procedures and mentors each nurse shows transformational leadership. In Indian organisations with high power distance, leaders who combine care with clear task expectations, as in Sinha's nurturant-task style, are often effective, and transformational behaviours have been linked to commitment in Indian banks and IT firms.

## Cautions
- The four Is overlap and are hard to separate in measurement.
- Charisma can be used for personal ends, as with narcissistic leaders who demand loyalty and suppress dissent.
- The model focuses on the leader and underplays followers and context.
- Questionnaire ratings may reflect liking of the leader as much as behaviour.
Good practice combines fair transactional exchanges with transformational behaviours, and keeps ethics and followers' wellbeing central.`,
    keyPoints: ["Burns and Bass", "Three transactional components and laissez-faire", "Four Is", "Augmentation", "Meta-analytic and training evidence", "Indian example", "Critiques including dark charisma"],
    module: "applied/1-4",
    ref: "Burns 1978; Bass 1985; Judge & Piccolo 2004; Barling, Weber & Kelloway 1996",
  },
  {
    id: "org-l01-009",
    subject: S,
    topic: "nurturant-task",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on J. B. P. Sinha's nurturant-task leadership.",
    plan: ["Indian context", "The style", "Transition and evidence"],
    answer: `## The Indian context
J. B. P. Sinha argued that Western participative leadership did not fit many Indian organisations in the 1970s and 1980s, where employees valued hierarchy, personal relationships and dependence on a caring superior, and where work commitment was often low in a soft work culture.

## The style
The nurturant-task leader combines two elements:
- Nurturance: care, affection, guidance and concern for subordinates' growth and welfare, like a family elder.
- Task orientation: clear goals, structure and high standards of work.
Crucially, nurturance is made contingent on task performance. The leader gives warmth and support to those who work hard, which turns dependence into productive effort.

## Transition and evidence
Sinha saw the style as transitional: as subordinates gain competence and commitment, the leader should move towards participative leadership. Studies in Indian organisations found the style linked with productivity and satisfaction. It anticipates later research on paternalistic leadership in high power distance cultures. Critics note that it may reinforce dependence if the transition never happens.`,
    keyPoints: ["Indian cultural context", "Nurturance and task orientation", "Nurturance contingent on performance", "Transitional nature", "Link to paternalistic leadership", "One critique"],
    module: "applied/1-4",
    ref: "Sinha 1980; 1995",
  },
  {
    id: "org-l01-010",
    subject: S,
    topic: "job-satisfaction",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Define job satisfaction. Discuss its causes, measurement and consequences.",
    plan: ["Definition", "Causes: job, person and fit", "Measurement", "Consequences including performance", "Indian findings"],
    answer: `## Definition
Locke defined job satisfaction as a pleasurable or positive emotional state resulting from the appraisal of one's job or job experiences. It can be global, an overall feeling, or facet-specific, about pay, supervision, co-workers, promotion and the work itself.

## Causes
- Job characteristics: the work itself, especially variety, autonomy and meaning, is the strongest predictor among facets.
- Pay and fairness: perceived fairness of pay and processes matters more than the absolute amount.
- Supervision and co-workers: supportive leadership and good relationships.
- Dispositions: positive affectivity and core self-evaluations, such as self-esteem and emotional stability, predict satisfaction; twin studies suggest a modest genetic component, and satisfaction is fairly stable across jobs.
- Person-job and person-organisation fit, and met expectations.
- Affective events theory: daily events at work trigger emotions that build attitudes over time.

## Measurement
- The Job Descriptive Index measures five facets with short adjectives.
- The Minnesota Satisfaction Questionnaire measures intrinsic and extrinsic satisfaction.
- The Faces scale and single global items give quick overall ratings.

## Consequences
- Performance: the satisfaction-performance link was long thought weak, but a large meta-analysis found a corrected correlation of about 0.30. The causal direction is debated: performance may lead to rewards and so to satisfaction.
- Withdrawal: lower satisfaction predicts absenteeism, intention to quit and turnover.
- Citizenship behaviour: satisfied employees help others and the organisation more.
- Counterproductive behaviour increases with dissatisfaction.
- Life satisfaction and health: job and life satisfaction spill over into each other.
Responses to dissatisfaction can be classified as exit, voice, loyalty and neglect.

## Indian findings
Studies of Indian employees highlight job security, family-friendly policies, respect from supervisors and fairness. IT and BPO employees often report dissatisfaction linked to night shifts, targets and limited growth, while government employees value security but may report low intrinsic satisfaction.

## Conclusion
Job satisfaction depends on the job, the person and their fit, and it matters for organisations because it relates to performance, citizenship, retention and employee wellbeing.`,
    keyPoints: ["Locke's definition", "Global and facet satisfaction", "Situational and dispositional causes", "Affective events theory", "JDI and MSQ", "Satisfaction-performance correlation", "Withdrawal and EVLN", "Indian findings"],
    module: "applied/2-3",
    ref: "Locke 1976; Judge et al. 2001; Weiss & Cropanzano 1996",
  },
  {
    id: "org-l01-011",
    subject: S,
    topic: "commitment",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on Meyer and Allen's three-component model of organisational commitment.",
    plan: ["The three components", "Antecedents", "Outcomes"],
    answer: `## The three components
- Affective commitment: emotional attachment to and identification with the organisation. "I stay because I want to."
- Continuance commitment: awareness of the costs of leaving, such as lost pension or few alternatives. "I stay because I have to."
- Normative commitment: a sense of obligation to remain. "I stay because I ought to."
A person can have all three in different degrees.

## Antecedents
Affective commitment grows from supportive leadership, fair treatment, perceived organisational support and meaningful work. Continuance commitment grows from investments and lack of alternatives. Normative commitment grows from socialisation, cultural values of loyalty and the organisation's investment in the employee, which may be strong in collectivist cultures such as India.

## Outcomes
Meta-analyses show that affective commitment has the strongest links with lower turnover, better attendance, higher performance, more citizenship behaviour and better employee wellbeing. Normative commitment has weaker positive links. Continuance commitment is unrelated or negatively related to performance and is linked to stress. Organisations should therefore build affective commitment rather than relying on making it costly to leave.`,
    keyPoints: ["Three components with examples", "Antecedents of each", "Cultural note on normative commitment", "Affective commitment has strongest outcomes", "Continuance commitment linked to stress"],
    module: "applied/2-3",
    ref: "Meyer & Allen 1991; Meyer et al. 2002",
  },
  {
    id: "org-l01-012",
    subject: S,
    topic: "burnout",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester", "mcp-entrance"],
    question: "What is burnout? Explain it using the job demands-resources model and suggest interventions.",
    plan: ["Definition and dimensions", "Status in ICD-11", "JD-R model", "Interventions at two levels", "Indian example"],
    answer: `## Definition and dimensions
Burnout is a response to chronic job stress. Maslach described three dimensions, measured by the Maslach Burnout Inventory:
- Emotional exhaustion: feeling drained and used up.
- Depersonalisation or cynicism: a detached, negative attitude towards clients or work.
- Reduced personal accomplishment or inefficacy: feeling ineffective.
It was first studied in human service professions such as nursing, teaching and social work.

## Status in ICD-11
ICD-11 lists burnout as an occupational phenomenon, not a medical condition, in the chapter on factors influencing health status. It refers specifically to the work context. People with burnout-like symptoms should be assessed for depression, which needs treatment.

## The job demands-resources model
Bakker and Demerouti proposed that every job has:
- Job demands: aspects requiring sustained effort, such as workload, time pressure, emotional demands and role conflict.
- Job resources: aspects that help achieve goals, reduce demands or stimulate growth, such as autonomy, social support, feedback and development opportunities.
Two processes follow:
- Health-impairment process: high demands drain energy and lead to burnout and health problems.
- Motivational process: resources foster engagement and performance.
Resources also buffer the effect of demands. Personal resources, such as self-efficacy and optimism, play a similar role.

## Interventions
- Organisational: reduce excessive workload, fix staffing and scheduling, clarify roles, increase autonomy and participation, train supportive supervisors, ensure fairness and recognition.
- Individual: stress management, CBT-based programmes, mindfulness, sleep and exercise, and boundaries between work and home.
Reviews find that organisational interventions, especially combined with individual ones, produce more lasting benefits than individual programmes alone. Maslach stresses mismatches in workload, control, reward, community, fairness and values.

## Indian example
A junior doctor in a busy government hospital in Mumbai who feels drained before each shift, has started seeing patients as cases and feels he achieves nothing shows the three dimensions. Interventions would include limiting duty hours, better staffing and supervision, peer support, and screening for depression, with referral for treatment if needed.`,
    keyPoints: ["Three dimensions", "MBI", "ICD-11 status", "Demands and resources defined", "Two processes and buffering", "Organisational and individual interventions", "Applied example"],
    module: "applied/2-3",
    ref: "Maslach, Schaufeli & Leiter 2001; Bakker & Demerouti 2007; WHO ICD-11 QD85",
  },
  {
    id: "org-l01-013",
    subject: S,
    topic: "selection-methods",
    marks: 10,
    difficulty: 3,
    exams: ["ugc-net", "ma-semester"],
    question: "Evaluate the major methods of personnel selection in terms of validity, fairness and practicality.",
    plan: ["Job analysis as the basis", "Methods with validity", "Fairness and adverse impact", "Practicality and utility", "Recommended combination"],
    answer: `## Job analysis first
Selection should begin with job analysis, identifying the tasks of the job and the knowledge, skills, abilities and other characteristics needed. This guides the choice of predictors and supports content validity.

## Methods and validity
- General mental ability tests: among the best predictors of performance and training success, especially in complex jobs.
- Structured interviews: questions based on job analysis, asked of all candidates and scored with rating guides. A recent reanalysis placed them at or near the top for validity. Behaviour description questions ask about past behaviour, and situational questions ask what one would do.
- Unstructured interviews: lower validity and prone to biases such as similar-to-me and first impressions.
- Work samples: good validity and seen as fair, but costly and suited to people who already have the skills.
- Personality tests: conscientiousness predicts performance across jobs, though faking can affect scores.
- Integrity tests: predict counterproductive behaviour and add to ability tests.
- Situational judgement tests: moderate validity for practical judgement.
- Assessment centres: several exercises, such as in-basket tasks, group discussions and role plays, rated by trained assessors; useful for managers, but expensive.
- Biodata and references: biodata can be valid if built carefully; references and graphology have low validity.

## Fairness and adverse impact
A method can be valid for all groups and still select some groups at lower rates. Adverse impact is often judged by the four-fifths rule. Cognitive tests show larger group differences than structured interviews, work samples and personality tests, so combining methods can reduce adverse impact. Applicants judge methods as fairer when they are clearly job-related. In India, selection must respect reservation and the RPwD Act's requirements for reasonable accommodation in government employment.

## Practicality and utility
Costs, time and the number of applicants matter. Utility analysis shows that even a moderately valid test can give large gains when the selection ratio is low and many people are hired. Multiple hurdle designs save costs by giving expensive steps only to those who pass early stages.

## Recommended combination
For most jobs, a cognitive ability or work sample test, a structured interview and a conscientiousness or integrity measure together give high validity, lower adverse impact and good acceptability. A casual chat with any free manager, as some firms use, is one of the weakest methods.`,
    keyPoints: ["Job analysis basis", "Validity of main methods", "Structured versus unstructured interviews", "Adverse impact and four-fifths rule", "Applicant reactions", "Utility and selection ratio", "Recommended combination"],
    module: "applied/1-4",
    ref: "Schmidt & Hunter 1998; Sackett et al. 2022; Ployhart & Holtz 2008",
  },
  {
    id: "org-l01-014",
    subject: S,
    topic: "rating-errors",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss methods of performance appraisal and common rating errors. How can appraisal be made more accurate and fair?",
    plan: ["Purposes", "Methods", "Rating errors with examples", "Improving accuracy", "Feedback and fairness"],
    answer: `## Purposes
Performance appraisal serves administrative purposes, such as pay, promotion and termination decisions, and developmental purposes, such as feedback and training needs. Mixing the two can make employees defensive.

## Methods
- Graphic rating scales: rate traits or behaviours from poor to excellent; simple but vague.
- Behaviourally anchored rating scales: each point on the scale is anchored with specific examples of behaviour, built from critical incidents; clearer but costly to develop.
- Behavioural observation scales: rate how often specific behaviours occur.
- Ranking and forced distribution: compare employees with each other; forced distribution can label good performers as poor in strong teams and harm cooperation.
- Management by objectives: jointly set goals and review results.
- 360-degree feedback: ratings from boss, peers, subordinates and self, best for development.
- Objective measures, such as sales, which may miss quality and teamwork.

## Rating errors
- Halo error: one impression colours all dimensions, as when a principal rates a teacher highly on everything because of her excellent English.
- Horns effect: the reverse, with one negative trait lowering all ratings.
- Leniency and severity: rating everyone too high or too low.
- Central tendency: putting everyone in the middle.
- Recency: overweighting recent events.
- Contrast: comparing with the person rated just before.
- Similar-to-me bias: favouring people like oneself.

## Improving accuracy
- Base criteria on job analysis.
- Use behaviourally anchored or observation scales.
- Frame-of-reference training, which gives raters a shared standard for each dimension, improves accuracy more than simply teaching about errors.
- Keep records of performance through the year to reduce recency.
- Use several raters and calibration meetings.
- Hold raters accountable for accurate ratings.

## Feedback and fairness
Employees accept appraisal more when the process is fair: clear criteria, a chance to give their view, consistent standards and respectful feedback. Feedback should focus on specific behaviour, not personality, and lead to agreed development plans. Linking appraisal to fair rewards supports motivation through expectancy and equity.`,
    keyPoints: ["Administrative and developmental purposes", "At least four methods", "BARS and critical incidents", "At least five rating errors with examples", "Frame-of-reference training", "Procedural fairness"],
    module: "applied/1-4",
    ref: "Landy & Farr 1980; Smith & Kendall 1963; Woehr & Huffcutt 1994",
  },
  {
    id: "org-l01-015",
    subject: S,
    topic: "kirkpatrick",
    marks: 5,
    difficulty: 1,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on Kirkpatrick's model of training evaluation.",
    plan: ["Four levels", "Example", "Limits"],
    answer: `## Four levels
Donald Kirkpatrick proposed four levels for evaluating training:
- Reaction: how trainees felt about the programme, such as satisfaction and perceived usefulness.
- Learning: what knowledge, skills or attitudes they gained, measured by tests or demonstrations.
- Behaviour: whether they use what they learned on the job, measured by observation or ratings.
- Results: effects on organisational outcomes, such as productivity, quality, sales, accidents or complaints.

## Example
After a customer-service course at a call centre in Mohali, trainees complete a feedback form (reaction), pass a role-play test (learning), are observed greeting and summarising callers three months later (behaviour), and the centre tracks customer satisfaction scores (results).

## Limits
Many organisations measure only reactions, which predict later levels weakly. The levels are not always linked in a chain: trainees may enjoy a course but not apply it, often because the workplace does not support transfer. Results are hard to attribute to training alone. Some add a fifth level, return on investment.`,
    keyPoints: ["Four levels in order", "Measures for each level", "Worked example", "Weak link from reactions", "Transfer problems"],
    module: "applied/1-4",
    ref: "Kirkpatrick 1959; Alliger et al. 1997",
  },
  {
    id: "org-l01-016",
    subject: S,
    topic: "schein-culture",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "What is organisational culture? Explain Schein's model and discuss how culture is created and changed.",
    plan: ["Definition", "Schein's three levels", "How culture forms and is transmitted", "Changing culture", "Culture versus climate and Indian examples"],
    answer: `## Definition
Organisational culture is the pattern of shared basic assumptions that a group has learned as it solved problems of adapting to its environment and integrating its members, which has worked well enough to be taught to new members as the correct way to perceive, think and feel.

## Schein's three levels
- Artefacts: visible structures and processes, such as office layout, dress, logos, ceremonies, stories and posters. Easy to see but hard to interpret.
- Espoused values: stated strategies, goals and philosophies, such as "we value open feedback".
- Basic underlying assumptions: unconscious, taken-for-granted beliefs about people, work, time and truth. These are the deepest level and the real drivers of behaviour.
When espoused values clash with basic assumptions, behaviour follows assumptions. For example, a company in Chennai with posters praising open feedback, where people who criticise managers are quietly sidelined, has an underlying assumption that challenging superiors is disloyal.

## How culture forms and is transmitted
- Founders and early leaders bring beliefs that shape early decisions; successful solutions become shared assumptions.
- Leaders transmit culture through what they pay attention to, how they react to crises, how they allocate rewards and status, and whom they hire, promote and fire.
- Socialisation of newcomers through orientation, mentors, stories and rituals.
- Schneider's attraction-selection-attrition process: people who fit are attracted, selected and stay, so cultures become more uniform.

## Changing culture
Culture change is slow and difficult. Steps include creating a sense of urgency, unfreezing old assumptions through evidence that they no longer work, leaders modelling new behaviour, changing reward and selection systems, and celebrating early successes. Lewin's unfreeze, change and refreeze model and Kotter's eight steps are often used. Changing artefacts and slogans alone does not change assumptions.

## Culture and climate
Climate refers to shared perceptions of policies and practices, such as a safety climate, usually measured by surveys. Culture is deeper. Both matter for behaviour.

## Indian examples
Researchers such as Sinha described a soft work culture in some Indian organisations, with personalised relations and lax rules, contrasted with synergistic cultures that combine warmth with high work standards. Many Indian family businesses have strong paternalistic cultures, and IT firms have developed meritocratic, global cultures.`,
    keyPoints: ["Definition", "Three levels with examples", "Espoused versus enacted values", "Role of founders and leaders", "ASA and socialisation", "Change strategies", "Culture versus climate", "Indian examples"],
    module: "applied/2-3",
    ref: "Schein 2010; Schneider 1987; Sinha 1990",
  },
  {
    id: "org-l01-017",
    subject: S,
    topic: "groupthink",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on groupthink.",
    plan: ["Definition and conditions", "Symptoms", "Prevention"],
    answer: `## Definition and conditions
Irving Janis defined groupthink as a mode of thinking in a highly cohesive group in which the striving for unanimity overrides realistic appraisal of alternatives. He studied policy fiascos such as the Bay of Pigs invasion. Conditions include high cohesion, insulation from outsiders, a directive leader who states a preference, lack of procedures for weighing options, and high stress with little hope of a better solution.

## Symptoms
- Illusion of invulnerability and belief in the group's morality.
- Collective rationalisation and stereotyping of outsiders.
- Self-censorship, an illusion of unanimity and direct pressure on dissenters.
- Self-appointed mindguards who shield the group from contrary information.
These lead to incomplete survey of alternatives, poor information search and failure to plan for problems.

## Prevention
Leaders should stay impartial at first, assign a devil's advocate, invite outside experts, divide the group into subgroups, and hold a second-chance meeting before final decisions. Research support for the full model is mixed, but the remedies are widely used, for example in boards and crisis teams.`,
    keyPoints: ["Janis's definition", "Antecedent conditions", "Symptoms", "Defective decision outcomes", "Preventive steps", "Mixed evidence"],
    module: "applied/2-3",
    ref: "Janis 1982; Esser 1998",
  },
  {
    id: "org-l01-018",
    subject: S,
    topic: "lewin-change",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss models of planned organisational change and the causes of resistance to change.",
    plan: ["Lewin's three-step model and force field", "Kotter's eight steps", "Action research and OD", "Resistance and how to manage it", "An example"],
    answer: `## Lewin's model
Kurt Lewin described change in three steps:
- Unfreezing: creating readiness by showing that the current state is not working.
- Changing or moving: introducing new behaviours, structures or systems.
- Refreezing: stabilising the new state through rewards, policies and culture.
His force field analysis sees the current state as a balance between driving forces and restraining forces. Lewin argued that reducing restraining forces, such as fear and lack of skill, works better than simply increasing pressure.

## Kotter's eight steps
1. Establish a sense of urgency.
2. Build a powerful guiding coalition.
3. Create a vision and strategy.
4. Communicate the vision widely.
5. Empower others to act and remove obstacles.
6. Generate short-term wins.
7. Consolidate gains and produce more change.
8. Anchor new approaches in the culture.
He warned against errors such as declaring victory too soon.

## Action research and organisation development
Organisation development uses action research: a cycle of diagnosing with members, planning and taking action, and evaluating results. Interventions include survey feedback, team building, process consultation and appreciative inquiry, which starts from strengths.

## Resistance to change
Causes include:
- Fear of the unknown and of losing jobs, status or skills.
- Habit and comfort with existing routines.
- Self-interest and threatened power.
- Lack of trust and poor communication.
- Group norms and culture.
Coch and French's study in a pyjama factory found that workers who participated in planning a change had less resistance and higher output than those who were simply told. Ways of managing resistance include communication and education, participation, support and training, negotiation, and fair processes. Manipulation and coercion may work in the short term but damage trust.

## Example
A hospital in Lucknow introducing electronic records might create urgency by showing billing delays, form a coalition of doctors and nurses, train staff, appoint peer champions, celebrate early wins and build the system into routines, while listening to staff concerns about workload and computer skills.`,
    keyPoints: ["Unfreeze, change, refreeze", "Force field analysis", "Kotter's steps", "Action research and OD interventions", "Causes of resistance", "Coch and French", "Strategies for managing resistance", "Applied example"],
    module: "applied/2-3",
    ref: "Lewin 1951; Kotter 1995; Coch & French 1948",
  },
  {
    id: "org-l01-019",
    subject: S,
    topic: "role-stress",
    marks: 10,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Discuss occupational stress with reference to role stress, the demand-control model and effort-reward imbalance. Include Indian research.",
    plan: ["Occupational stress", "Role stressors and Pareek's work", "Demand-control-support model", "Effort-reward imbalance", "Consequences and interventions"],
    answer: `## Occupational stress
Occupational stress arises when job demands exceed a person's resources or when work conditions threaten wellbeing. It affects health, performance and turnover, and is a growing concern in Indian sectors such as IT, banking, health care and education.

## Role stress
Kahn and colleagues described role stressors:
- Role conflict: incompatible demands, such as two managers wanting opposite priorities.
- Role ambiguity: unclear expectations or criteria for evaluation.
- Role overload: too many demands for the time available.
Udai Pareek developed the Organisational Role Stress scale, measuring ten role stressors, including inter-role distance (conflict between work and other roles), role stagnation, role expectation conflict, role erosion, role overload, role isolation, personal inadequacy, self-role distance, role ambiguity and resource inadequacy. Indian studies using the scale found role overload, inter-role distance and resource inadequacy common among managers, doctors and teachers.

## The demand-control-support model
Karasek proposed that strain is highest in jobs with high psychological demands and low decision latitude, called high-strain jobs, such as assembly line work at a fast pace. Active jobs, with high demands and high control, promote learning. Johnson and Hall added social support: iso-strain jobs, with high demands, low control and low support, carry the highest risk of heart disease and poor mental health.

## Effort-reward imbalance
Siegrist proposed that strain arises when high effort is not matched by rewards such as pay, esteem and job security. Overcommitment, an inability to withdraw from work, increases the risk. Effort-reward imbalance predicts heart disease and depression in longitudinal studies.

## Consequences
Work stress is linked with burnout, depression, anxiety, sleep problems, high blood pressure, substance use, absenteeism, accidents and turnover. Work-family conflict is especially relevant for Indian women, who often carry the main responsibility for household work.

## Interventions
- Organisational: job redesign to increase control, clear roles, fair rewards, manageable workloads, flexible hours and supportive supervision.
- Individual: stress management, CBT, mindfulness and building social support.
- Policy: occupational health services and mental health support at work.
Reviews suggest that combining organisational and individual approaches works best.`,
    keyPoints: ["Role conflict, ambiguity and overload", "Pareek's ORS scale", "Indian findings", "Demand-control and iso-strain", "Effort-reward imbalance and overcommitment", "Health consequences", "Multilevel interventions"],
    module: "applied/2-3",
    ref: "Kahn et al. 1964; Pareek 1983; Karasek 1979; Siegrist 1996",
  },
  {
    id: "org-l01-020",
    subject: S,
    topic: "ocb",
    marks: 5,
    difficulty: 2,
    exams: ["ugc-net", "ma-semester"],
    question: "Write a short note on organisational citizenship behaviour.",
    plan: ["Definition", "Dimensions and targets", "Causes, effects and dark side"],
    answer: `## Definition
Dennis Organ defined organisational citizenship behaviour (OCB) as discretionary behaviour that is not directly or explicitly recognised by the formal reward system, and that in the aggregate promotes the effective functioning of the organisation. Examples include helping a new colleague, attending optional meetings and speaking well of the organisation.

## Dimensions and targets
Organ described altruism, conscientiousness beyond requirements, sportsmanship (tolerating minor inconveniences without complaint), courtesy (preventing problems for others) and civic virtue (responsible participation in organisational life). Williams and Anderson grouped OCB by target: OCB-I, directed at individuals, and OCB-O, directed at the organisation.

## Causes, effects and dark side
OCB is predicted by job satisfaction, perceived fairness, affective commitment, supportive leadership and conscientiousness and agreeableness. It improves unit performance and raises managers' ratings of employees. However, when citizenship becomes expected, it can lead to citizenship pressure, role overload and work-family conflict, and it can be unfairly expected more from women.`,
    keyPoints: ["Organ's definition", "Five dimensions", "OCB-I and OCB-O", "Antecedents", "Effects on performance and ratings", "Citizenship pressure"],
    module: "applied/2-3",
    ref: "Organ 1988; Williams & Anderson 1991; Bolino et al. 2013",
  },
];
