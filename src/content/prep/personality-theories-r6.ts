import type { PrepQuestion } from "@/lib/prep/types";
import { ALL, NMS, qx } from "./qbx3-kit";

/** Personality r6: type theories, Murray's needs, Mischel's CAPS and the Indian view of temperament. */
const { mcq, ar } = qx("personality-theories", NMS, "personality-theories");

export const QUESTIONS_R6: PrepQuestion[] = [
  mcq("pers-r6-01", "type-theories", 1,
    "Sheldon's somatotype theory linked a muscular, athletic build to a temperament that is",
    ["relaxed, sociable and fond of comfort", "bold, energetic and assertive", "shy, restrained and sensitive", "calm, slow and easily satisfied"], 1,
    "Sheldon called the muscular build mesomorphy and linked it to somatotonia: bold, energetic, assertive. The relaxed, sociable, comfort loving temperament (viscerotonia) went with the soft, round endomorph. The shy, restrained, sensitive temperament (cerebrotonia) went with the thin ectomorph. Calm and slow describes the phlegmatic humour in the older Greek scheme, not Sheldon's.",
    { exams: ALL, ref: "Sheldon 1942" }),
  mcq("pers-r6-02", "type-theories", 2,
    "In the ancient Greek theory of four temperaments, a person who is quick to anger and easily irritated was called",
    ["sanguine", "phlegmatic", "melancholic", "choleric"], 3,
    "Hippocrates and later Galen linked the choleric temperament to yellow bile: hot tempered and irritable. Sanguine (blood) was cheerful and hopeful, phlegmatic (phlegm) calm and slow, and melancholic (black bile) sad and thoughtful. Eysenck later placed the four on his extraversion and neuroticism circle.",
    { exams: ALL, ref: "Galen; Eysenck 1967" }),
  mcq("pers-r6-03", "murray", 2,
    "Henry Murray's term for features of the environment that help or block a person's needs is",
    ["press", "thema", "archetype", "schema"], 0,
    "Murray paired needs, such as achievement or affiliation, with press, the forces in the environment that bear on them. A thema is the combined pattern of a need and a press, the unit he analysed in TAT stories. An archetype is Jung's inherited image. A schema is a knowledge structure in cognitive psychology.",
    { exams: ALL, ref: "Murray 1938, Explorations in Personality" }),
  mcq("pers-r6-04", "mischel", 3,
    "In Mischel and Shoda's cognitive affective personality system (CAPS), the stable part of personality is",
    ["the average level of a trait across all settings", "a person's typical pattern of if-then reactions to situations", "the unconscious conflicts formed in early childhood", "the inherited type set at birth"], 1,
    "CAPS says a person is consistent in how they vary: for example, aggressive when warned by an adult but gentle with peers. This if-then signature is stable over time. A single average trait level is what classic trait theory measures and what Mischel criticised. Unconscious conflicts are a psychodynamic idea. Inherited types belong to type theories.",
    { ref: "Mischel and Shoda 1995" }),
  ar("pers-r6-05", "trait-theories", 2,
    "Cattell used factor analysis to arrive at sixteen source traits.",
    "Factor analysis groups items that correlate highly with each other into fewer underlying factors.",
    0,
    "Both are true and R explains A. Cattell began with many trait words and ratings and used factor analysis to reduce them to sixteen source traits, measured by the 16PF. Factor analysis finds clusters of correlated items and summarises each as one factor, which is exactly how the sixteen were found.",
    { ref: "Cattell 1946, 1957" }),
  mcq("pers-r6-06", "type-theories", 3,
    "The triguna personality scales developed in India, such as the Vedic Personality Inventory, describe personality in terms of",
    ["introversion, extraversion and neuroticism", "sattva, rajas and tamas", "vata, pitta and kapha", "id, ego and superego"], 1,
    "These scales measure the three gunas from Samkhya and the Gita: sattva (clarity, calm), rajas (activity, restlessness) and tamas (inertia, dullness). Introversion, extraversion and neuroticism come from Eysenck. Vata, pitta and kapha are Ayurvedic doshas, a different, body based scheme. Id, ego and superego are Freud's.",
    { exams: ALL, ref: "Wolf 1999; Mathew 1995 (Mysore Triguna Scale)" }),
];
