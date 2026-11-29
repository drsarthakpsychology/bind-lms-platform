import type { PrepQuestion } from "@/lib/prep/types";
import { ALL, NMS, qx } from "./qbx3-kit";

/** Social r6: culture and the self, affiliation, and social psychology applied to Indian problems. */
const { mcq, ar } = qx("social", NMS, "social");

export const QUESTIONS_R6: PrepQuestion[] = [
  mcq("soc-r6-01", "culture-self", 2,
    "Markus and Kitayama's interdependent self, common in many Asian cultures including India, is a self that is",
    ["defined mainly by unique inner traits and personal goals", "defined mainly through relationships, roles and group belonging", "the same in every culture, as shown by twin studies", "formed only after the identity crisis of adolescence"], 1,
    "The interdependent self sees oneself through relationships and roles, such as son, student or member of a community, and values fitting in. A self defined by unique inner traits is the independent self, more typical of North American samples. The point of the theory is that selves differ across cultures, not that they are the same. Identity in adolescence is Erikson's idea and does not define this concept.",
    { exams: ALL, ref: "Markus and Kitayama 1991" }),
  mcq("soc-r6-02", "culture-self", 3,
    "J. B. P. Sinha's 'nurturant task leader' is a style of leadership in Indian organisations that",
    ["leaves all decisions to the team and stays out of the way", "uses only rewards and punishments to get work done", "combines care for juniors with a firm focus on getting the task done", "follows Western participative styles without change"], 2,
    "Sinha found that Indian employees often respond well to a leader who is warm and protective, like an elder, but makes this care depend on hard work, and who can move towards participation as juniors grow. Staying out of the way is laissez faire leadership. Rewards and punishments alone describe transactional leadership. The point of the model is that it is shaped by Indian culture, not copied from the West.",
    { exams: ALL, ref: "J. B. P. Sinha 1980" }),
  mcq("soc-r6-03", "affiliation", 2,
    "In Schachter's studies, women told they would get painful shocks mostly chose to wait",
    ["alone, to avoid being seen as afraid", "with other women about to take part in the same study", "with anyone at all, even if in a different study", "with the experimenter in his office"], 1,
    "Highly anxious participants preferred to wait with others in the same situation; Schachter wrote that 'misery loves miserable company'. This supports social comparison: we seek people who can help us judge our feelings. Waiting alone was chosen more by the low anxiety group. They did not want just anyone; people in a different study were not preferred. Waiting with the experimenter was not one of the choices studied.",
    { exams: ALL, ref: "Schachter 1959" }),
  mcq("soc-r6-04", "applied-social", 3,
    "Durganand Sinha's work on psychology and rural development in India argued that",
    ["development plans must take local beliefs, values and social structure into account", "Western tests can be used in villages without any change", "psychology has no part to play in social and economic change", "poverty is caused mainly by low intelligence in villagers"], 0,
    "D. Sinha called for indigenised, problem focused psychology, in which programmes fit local values, beliefs and social structure. He criticised uncritical use of Western tests. He argued strongly that psychology must contribute to national development. He rejected explanations that blame the poor, pointing instead to deprivation and social conditions.",
    { exams: ALL, ref: "D. Sinha 1986, Psychology in a Third World Country" }),
  ar("soc-r6-05", "applied-social", 3,
    "Public campaigns about mental illness work better when they include people who speak about their own recovery.",
    "Contact with members of a stigmatised group, under good conditions, reduces prejudice towards that group.",
    0,
    "Both are true and R explains A. Anti-stigma research finds that contact based approaches, such as people with lived experience telling their stories, reduce stigma more than education alone. This applies Allport's contact hypothesis to mental illness, and has been used in Indian anti-stigma work as well.",
    { ref: "Corrigan; Thornicroft; Allport 1954" }),
  mcq("soc-r6-06", "applied-social", 2,
    "A message on a hotel card saying 'most guests who stayed in this room reused their towels' increased towel reuse. This best shows",
    ["the foot in the door technique", "cognitive dissonance from a broken promise", "the sleeper effect", "the power of a descriptive social norm"], 3,
    "Telling people what most others like them do is a descriptive norm, and the more similar the group, the stronger its pull. Foot in the door needs a small earlier request. Dissonance needs a clash between a belief and an act, and no promise was made. The sleeper effect is delayed persuasion when a weak source is forgotten.",
    { exams: ALL, ref: "Goldstein, Cialdini and Griskevicius 2008" }),
];
