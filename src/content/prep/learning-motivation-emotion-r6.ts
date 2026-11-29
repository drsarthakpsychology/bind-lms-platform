import type { PrepQuestion } from "@/lib/prep/types";
import { ALL, NMS, qx } from "./qbx3-kit";

/** Learning, motivation and emotion r6: punishment, the matching law, incentives, goal setting, emotional intelligence and regulation. */
const { mcq, ar } = qx("learning-motivation-emotion", NMS, "motivation-emotion");
const LM = { module: "learning-memory" };

export const QUESTIONS_R6: PrepQuestion[] = [
  mcq("lme-r6-01", "punishment", 2,
    "Taking away a teenager's phone for a week after he skips school is an example of",
    ["positive punishment", "negative reinforcement", "negative punishment", "extinction"], 2,
    "Removing something pleasant to reduce a behaviour is negative punishment. Positive punishment adds something unpleasant, such as extra chores. Negative reinforcement removes something unpleasant to increase a behaviour. Extinction is stopping the reward that kept a behaviour going.",
    { exams: ALL, ...LM, ref: "Skinner; standard texts" }),
  mcq("lme-r6-02", "punishment", 3,
    "Research on punishment suggests it works best to reduce a behaviour when it is",
    ["delayed until the end of the day, when the parent is calm", "given right away, every time, with a better behaviour taught", "severe, but given only now and then so that it is feared", "given by a stranger, so the child does not resent the parent"], 1,
    "Punishment works best when it is immediate, consistent and paired with reinforcing an alternative behaviour. Delay weakens the link to the act. Rare, harsh punishment teaches fear and aggression and the behaviour returns when the punisher is absent. A stranger has no ongoing relationship to guide the child.",
    { exams: ALL, ...LM, ref: "Azrin and Holz 1966; Gershoff 2002" }),
  mcq("lme-r6-03", "matching-law", 3,
    "Herrnstein's matching law states that, with two choices on variable interval schedules, an animal",
    ["always picks the richer choice only", "splits its responses in proportion to the reinforcement each gives", "responds equally to both choices", "stops responding once rewards come at random"], 1,
    "The matching law says the share of responses on each choice matches the share of reinforcement it gives, so a key paying twice as often gets about twice the pecks. Picking only the richer choice is maximising, which is not what is seen on interval schedules. Equal responding ignores the difference in payoff. Variable schedules keep responding going, not stop it.",
    { ...LM, ref: "Herrnstein 1961" }),
  mcq("lme-r6-04", "goal-setting", 2,
    "According to Locke and Latham's goal setting theory, which goal is most likely to raise a student's performance?",
    ["'Do your best this term and try hard in every subject'", "'Score 70 percent in the next maths test, with a weekly check'", "'Try to become a better and more serious student'", "'Study whenever you feel like it, as long as you enjoy it'"], 1,
    "Specific, challenging goals with feedback raise performance more than vague ones. 'Do your best' sounds motivating but gives no target to aim at or check against. 'Be a better student' is vague. 'Whenever you feel like it' sets no goal at all.",
    { exams: ALL, ref: "Locke and Latham 1990, 2002" }),
  mcq("lme-r6-05", "emotional-intelligence", 2,
    "Mayer and Salovey's ability model of emotional intelligence has four branches. Which is one of them?",
    ["Managing emotions", "Verbal fluency", "Need for achievement", "Openness to experience"], 0,
    "The four branches are perceiving, using, understanding and managing emotions, measured by the MSCEIT. Verbal fluency is a part of general intelligence. Need for achievement is McClelland's motive. Openness to experience is a Big Five trait, which is why mixed models of EI are criticised for overlapping with personality.",
    { exams: ALL, ref: "Mayer and Salovey 1997" }),
  ar("lme-r6-06", "emotion-regulation", 3,
    "People who habitually suppress their emotions tend to report poorer wellbeing than people who habitually reappraise.",
    "Suppression acts early, before the emotion has fully formed, while reappraisal acts only after the response is under way.",
    2,
    "A is true but R is false. In Gross's model it is the other way round: reappraisal is antecedent focused, changing the meaning before the emotion fully forms, while suppression is response focused and hides an emotion already under way. Suppression leaves the feeling and its arousal in place and strains social ties, which helps explain the poorer wellbeing.",
    { ref: "Gross and John 2003" }),
  mcq("lme-r6-07", "incentive", 2,
    "Eating a sweet after a full meal, though you are not hungry, is best explained by",
    ["drive reduction theory", "incentive theory", "instinct theory", "homeostasis"], 1,
    "Incentive theory says outside goals pull behaviour, here the taste of the sweet, even when no need is present. Drive reduction would predict no eating once hunger is gone. Instinct theory explains fixed inborn patterns, not choosing a dessert. Homeostasis would have the body stop eating once its needs are met.",
    { exams: ALL, ref: "Standard texts" }),
];
