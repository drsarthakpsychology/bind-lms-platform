import type { PrepQuestion } from "@/lib/prep/types";
import { ALL, NMS, qx } from "./qbx3-kit";

/** Developmental r6: temperament, brain development, motor milestones, executive function and prosocial behaviour. */
const { mcq, ar, mt } = qx("developmental", NMS, "lifespan");

export const QUESTIONS_R6: PrepQuestion[] = [
  mcq("dev-r6-01", "temperament", 1,
    "In Thomas and Chess's New York Longitudinal Study, a baby who is irregular in eating and sleeping, cries intensely and is slow to accept change was called",
    ["an easy child", "a slow to warm up child", "a difficult child", "a securely attached child"], 2,
    "Thomas and Chess described three temperament groups. Difficult children, about 10 percent, were irregular, intense and negative to new things. Easy children, about 40 percent, were regular and cheerful. Slow to warm up children, about 15 percent, were mild and needed time with new things but were not intense. Secure attachment describes the bond with a carer, not temperament.",
    { exams: ALL, ref: "Thomas and Chess 1977" }),
  mcq("dev-r6-02", "temperament", 3,
    "Thomas and Chess's idea of 'goodness of fit' means that a child's outcome depends most on",
    ["the match between the child's temperament and the demands of the setting", "the child's temperament alone, which is fixed from birth", "the parents' income and level of education", "how early the child begins formal schooling"], 0,
    "Goodness of fit says a difficult temperament leads to problems mainly when carers and settings clash with it; patient, flexible parenting can lead to good outcomes. Temperament is partly stable but is not destiny on its own, and it can change. Income and education matter for development but are not what the concept describes. School starting age is unrelated to the idea.",
    { ref: "Thomas and Chess 1977" }),
  mcq("dev-r6-03", "brain-development", 3,
    "The fact that the prefrontal cortex is among the last brain areas to finish myelination and synaptic pruning helps explain why adolescents",
    ["learn new languages more easily than infants", "lose most of their long term memories", "show weaker impulse control in exciting, peer laden settings", "stop growing new synapses after age 12"], 2,
    "Reward related areas mature earlier than prefrontal control, which keeps developing into the mid twenties, so risk taking rises when peers are watching. Infants, not adolescents, have the edge in learning languages. Adolescents do not lose long term memories. Synapses keep forming and changing throughout life; pruning removes unused ones, it does not stop growth at 12.",
    { exams: ALL, ref: "Casey; Steinberg dual systems model" }),
  mt("dev-r6-04", "motor-development", 1,
    "Match the motor milestone (List I) with the age at which most children reach it (List II).",
    ["Holds head steady when held upright", "Sits without support", "Walks alone", "Hops on one foot"],
    ["About 6 to 7 months", "About 4 years", "About 3 to 4 months", "About 12 to 15 months"],
    ["A-I, B-III, C-IV, D-II", "A-III, B-I, C-II, D-IV", "A-III, B-IV, C-I, D-II", "A-III, B-I, C-IV, D-II"], 3,
    "Head control comes by about 3 to 4 months, sitting without support by about 6 to 7 months, walking alone by about 12 to 15 months and hopping on one foot by about 4 years. The other codes swap sitting with head control, or walking with hopping, which reverses the head to toe and gross to fine order of motor development.",
    { exams: ALL, ref: "WHO motor development study 2006; standard milestones" }),
  mcq("dev-r6-05", "executive-function", 2,
    "In the marshmallow test, Mischel asked young children to wait alone to earn a second treat. The test is mainly a measure of",
    ["delay of gratification", "object permanence", "theory of mind", "conservation of number"], 0,
    "Waiting for a bigger later reward instead of a smaller one now is delay of gratification, a part of self control and executive function. Object permanence is knowing hidden things exist. Theory of mind is understanding others' beliefs, as in the false belief task. Conservation of number is Piaget's test that the count stays the same when a row is spread out.",
    { exams: ALL, ref: "Mischel, Shoda and Rodriguez 1989" }),
  ar("dev-r6-06", "prosocial-development", 2,
    "Toddlers as young as 18 months often help an adult pick up a dropped object without being asked.",
    "Helping in toddlers appears only after they have been praised or rewarded for it many times.",
    2,
    "A is true but R is false. Warneken and Tomasello found that 18-month-olds help spontaneously, and giving a reward for helping actually reduced later helping. This suggests an early, partly natural tendency to help that socialisation then shapes.",
    { ref: "Warneken and Tomasello 2006, 2008" }),
];
