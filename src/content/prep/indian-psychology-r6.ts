import type { PrepQuestion } from "@/lib/prep/types";
import { kit } from "./qb5-kit";
import { CORE_FIGS } from "./visuals/core-figs";

const koshas = CORE_FIGS.find((c) => c.id === "fig-panchakosha")!.v;

/** Indian psychology r6: purusharthas, the koshas, Sufi psychology, consciousness, karma and anasakti. */
const { mcq, ar } = kit("indian-psychology", ["ugc-net", "cuet-pg", "ma-semester"], "foundations");
const NET = { exams: ["ugc-net" as const, "ma-semester" as const] };

export const QUESTIONS_R6: PrepQuestion[] = [
  mcq("ip-r6-01", "purushartha", 1,
    "Which of these is NOT one of the four purusharthas, the aims of human life?",
    ["Dharma", "Artha", "Ahimsa", "Moksha"], 2,
    "The four purusharthas are dharma (duty and right living), artha (wealth and security), kama (pleasure and desire) and moksha (liberation). Ahimsa, non-violence, is an ethical value, the first of Patanjali's yamas and central in Jainism, but it is not a purushartha.",
    { ref: "Standard texts on Hindu ethics" }),
  {
    ...mcq("ip-r6-02", "panchakosha", 2,
    "In the panchakosha model, the sheath made of breath and vital energy is the",
    ["annamaya kosha", "pranamaya kosha", "manomaya kosha", "vijnanamaya kosha"], 1,
    "Pranamaya kosha is the vital sheath of prana, which pranayama aims to regulate. Annamaya is the physical body made of food. Manomaya is the mind of senses, feelings and thoughts. Vijnanamaya is the sheath of discernment and intellect.",
    { ref: "Taittiriya Upanishad 2.2" }),
    visual: koshas,
  },
  mcq("ip-r6-03", "sufism", 2,
    "In Sufi psychology, the nafs refers mainly to",
    ["the lower, desiring self that must be disciplined", "the soul's final union with God", "a ritual of whirling dance", "the community of disciples around a teacher"], 0,
    "The nafs is the ego or lower self, driven by desire, which the Sufi path works to refine through stages such as the commanding self and the self at peace. Union with God is fana or baqa. The whirling dance is the sama of the Mevlevi order. A teacher's circle of disciples is linked to the pir and murid relationship, not the nafs.",
    { ...NET, ref: "Frager, Heart, Self and Soul 1999" }),
  mcq("ip-r6-04", "consciousness", 3,
    "The Mandukya Upanishad describes four states of consciousness. The fourth, beyond waking, dreaming and deep sleep, is called",
    ["jagrat", "svapna", "sushupti", "turiya"], 3,
    "Turiya is the fourth state, pure awareness that underlies the other three. Jagrat is waking, svapna is dreaming and sushupti is dreamless deep sleep. The Upanishad links the four to the syllable Om.",
    { ...NET, ref: "Mandukya Upanishad" }),
  ar("ip-r6-05", "anasakti", 3,
    "Indian studies have found that people high in anasakti report less distress under stress.",
    "Anasakti means acting with effort while staying unattached to the results, which lessens worry about outcomes.",
    0,
    "Both are true and R explains A. Pande and Naidu drew anasakti from the Gita's idea of nishkama karma and found that people high in it reported fewer stress related problems. Because effort stays high but clinging to results falls, outcome worry is reduced.",
    { ref: "Pande and Naidu 1992" }),
  mcq("ip-r6-06", "karma", 2,
    "In the Bhagavad Gita, nishkama karma means",
    ["giving up all action and leaving society", "acting according to one's duty without craving its fruits", "performing rituals to win rewards in the next life", "accepting fate so that no effort is needed"], 1,
    "Nishkama karma is desireless action: doing one's duty fully while letting go of attachment to the result, as in Gita 2.47. Giving up all action is renunciation of the kind the Gita warns against. Ritual for reward is sakama karma. Passive acceptance of fate is not the Gita's teaching, which stresses action.",
    { ref: "Bhagavad Gita 2.47, 3.19" }),
];
