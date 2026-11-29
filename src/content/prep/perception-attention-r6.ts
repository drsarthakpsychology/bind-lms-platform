import type { PrepQuestion } from "@/lib/prep/types";
import { ALL, NMS, qx } from "./qbx3-kit";

/** Perception-attention r6: pain, constancy and perceptual set. */
const { mcq, ar } = qx("perception-attention", NMS, "sensation-perception");

export const QUESTIONS_R6: PrepQuestion[] = [
  mcq("pa-r6-01", "pain", 2,
    "Melzack and Wall's gate control theory explains why rubbing a bumped elbow eases the pain. According to the theory,",
    ["rubbing destroys the pain receptors in the skin", "touch signals in large fibres close a gate in the spinal cord", "pain is felt only when the brain releases endorphins", "the pain signal travels faster than any touch signal"], 1,
    "Large touch fibres activate cells in the dorsal horn of the spinal cord that close the gate on small pain fibres, and the brain can also close it from above. Rubbing does not destroy receptors. Endorphins reduce pain rather than cause it. Touch signals in large fibres travel faster than pain in small fibres, not slower.",
    { exams: ALL, ref: "Melzack and Wall 1965" }),
  ar("pa-r6-02", "pain", 3,
    "Soldiers with severe wounds sometimes report little pain until they are safe.",
    "The brain can send signals down the spinal cord that reduce incoming pain.",
    0,
    "Both are true and R explains A. Beecher's wartime reports showed that meaning and context change pain. Descending pathways from the periaqueductal grey release endogenous opioids and close the gate on pain signals, so a wound in battle can hurt less than the same wound in daily life.",
    { ref: "Beecher 1946; Melzack and Wall 1965" }),
  mcq("pa-r6-03", "perceptual-constancy", 1,
    "A friend walking away from you looks the same height even though her image on your retina is shrinking. This is",
    ["size constancy", "shape constancy", "colour constancy", "motion parallax"], 0,
    "Size constancy keeps an object's perceived size stable as distance changes, by taking distance into account. Shape constancy keeps a door looking rectangular as it opens. Colour constancy keeps a mango looking yellow under different light. Motion parallax is a depth cue in which near things seem to move faster than far ones.",
    { exams: ALL, ref: "Standard texts" }),
  mcq("pa-r6-04", "perceptual-constancy", 3,
    "In the Ames room, a person walking from one corner to the other seems to grow or shrink. The illusion works because",
    ["the walls are painted to cause after images", "the room is really a normal rectangle", "the viewer assumes the oddly shaped room is rectangular", "the person is lit by a moving spotlight"], 2,
    "The room is trapezoid shaped but built to look rectangular from the peephole, so the viewer misjudges distance and size constancy fails. After images play no part. The room is not a rectangle; that is the trick. No moving light is used; the change in size comes from the distance cues alone.",
    { exams: ALL, ref: "Ames 1952; Gregory" }),
  mcq("pa-r6-05", "perception-motivation-culture", 2,
    "Hungry participants judged blurred pictures as food more often than fed ones. This is best explained by",
    ["a perceptual set shaped by motivation", "sensory adaptation to the pictures", "the Weber fraction for vision", "binocular rivalry between the eyes"], 0,
    "Motivation creates a readiness to see things that meet a need, a perceptual set. Sensory adaptation would make a steady stimulus fade, not become food. The Weber fraction concerns noticing changes in intensity. Binocular rivalry is the switching seen when each eye gets a different image.",
    { exams: ALL, ref: "McClelland and Atkinson 1948; Allport on perceptual set" }),
  mcq("pa-r6-06", "pain", 3,
    "Phantom limb pain after an amputation is best taken as evidence that",
    ["the cut nerve endings alone produce the pain", "pain is always a sign of current tissue damage", "patients are imagining the pain on purpose", "the brain can build a body image and pain without input"], 3,
    "Pain felt in a missing limb shows that the brain's body map, which Melzack called the neuromatrix, can generate experience without signals from the limb. Cut nerve endings play some part, but blocking them often does not stop the pain. There is no tissue in the missing limb to be damaged. The pain is real, not invented, and mirror box therapy can ease it.",
    { ref: "Melzack 1990; Ramachandran" }),
];
