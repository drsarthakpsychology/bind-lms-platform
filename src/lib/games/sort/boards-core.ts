import { exams } from "../tags";
import type { SortBoard, SortGroup, SortItem } from "./boards";

/**
 * Sort boards for the core fields (biological, cognitive, developmental,
 * social, personality, motivation and emotion, history, Indian psychology).
 * These sort ideas, not disorders: each group has a plain label and `dx` is
 * only a key on its board. Tile ids use their own prefix ("cr") so no other
 * set's ids move. Server code only: the answers are here.
 */

let n = 0;
const it = (text: string, why: string): SortItem => ({ id: `cr${(++n).toString(36)}`, text, why });
const g = (dx: string, label: string, items: [SortItem, SortItem, SortItem, SortItem]): SortGroup => ({ dx, label, items, threshold: null });

export const BOARDS_CORE: SortBoard[] = [
  // Biological psychology
  {
    id: "sb-core-01",
    title: "Which lobe?",
    topic: "neuroscience",
    difficulty: 1,
    module: "brain",
    objective: "Match brain areas and the effects of damage to the frontal, temporal, parietal and occipital lobes.",
    exams: exams("basic"),
    groups: [
      g("lobe-frontal", "Frontal lobe", [it("Broca's area for producing speech", "Broca's area sits in the left inferior frontal gyrus."), it("Primary motor cortex in the precentral gyrus", "The motor strip lies just in front of the central sulcus, in the frontal lobe."), it("Planning, judgement and holding a goal in mind", "These executive jobs belong to the prefrontal cortex."), it("Phineas Gage's change in personality", "The iron rod passed through his frontal lobes.")]),
      g("lobe-temporal", "Temporal lobe", [it("Primary auditory cortex in Heschl's gyrus", "Hearing is first processed on the upper surface of the temporal lobe."), it("Wernicke's area for understanding speech", "Wernicke's area is in the back of the left superior temporal gyrus."), it("Hippocampus, which forms new memories", "The hippocampus lies in the medial temporal lobe."), it("Amygdala, which flags threat and fear", "The amygdala sits deep in the front of the temporal lobe.")]),
      g("lobe-parietal", "Parietal lobe", [it("Primary somatosensory cortex for touch", "The postcentral gyrus, just behind the central sulcus, is parietal."), it("Ignoring the left side of space after a stroke", "Neglect follows damage to the right parietal lobe."), it("The 'where' stream for location and reaching", "The dorsal visual stream runs from the occipital to the parietal lobe."), it("Trouble with sums, writing and naming fingers", "Gerstmann's signs come from the dominant angular gyrus, which is parietal.")]),
      g("lobe-occipital", "Occipital lobe", [it("Primary visual cortex around the calcarine sulcus", "Area 17, the first stop for vision, lines the calcarine sulcus."), it("Cortical blindness when both sides are damaged", "Loss of both visual cortices removes sight though the eyes work."), it("Loss of the opposite half of the visual field", "One occipital lobe sees the opposite half of space."), it("Seizures that bring flashes and simple shapes", "Occipital seizures cause simple visual hallucinations.")]),
    ],
    thresholds: null,
    refs: ["Standard neuroanatomy: lobes, Brodmann areas, lesion effects"],
  },
  {
    id: "sb-core-02",
    title: "Which messenger?",
    topic: "neuroscience",
    difficulty: 2,
    module: "brain",
    objective: "Link dopamine, serotonin, acetylcholine and GABA to where they are made, what they do and the medicines that act on them.",
    exams: exams("all"),
    groups: [
      g("nt-dopamine", "Dopamine", [it("Made in the substantia nigra and the VTA", "Both are midbrain dopamine centres."), it("Its loss in the striatum causes Parkinson's", "Parkinson's follows the death of nigrostriatal dopamine neurons."), it("Reward signal along the mesolimbic path", "The mesolimbic path runs to the nucleus accumbens."), it("Keeps prolactin release in check", "Tuberoinfundibular dopamine holds back prolactin.")]),
      g("nt-serotonin", "Serotonin", [it("Made in the raphe nuclei of the brainstem", "Serotonin neurons cluster in the raphe nuclei."), it("Built from the amino acid tryptophan", "Tryptophan is its precursor."), it("SSRIs block its reuptake", "Selective serotonin reuptake inhibitors keep it in the synapse."), it("Turned into melatonin in the pineal gland", "The pineal gland makes melatonin from serotonin.")]),
      g("nt-ach", "Acetylcholine", [it("Released where nerves meet muscles", "Acetylcholine is the transmitter at the neuromuscular junction."), it("Made in the nucleus basalis of Meynert", "This basal forebrain centre supplies the cortex."), it("Lost early in Alzheimer's disease", "Cholinergic loss is an early change, hence donepezil."), it("Broken down by cholinesterase", "Cholinesterase ends its action in the synapse.")]),
      g("nt-gaba", "GABA", [it("The main inhibitory messenger of the brain", "GABA is the brain's main brake."), it("Benzodiazepines boost its A receptor", "They make the GABA-A channel open more often."), it("Made from glutamate", "Glutamate decarboxylase turns glutamate into GABA."), it("Opens chloride channels to quiet a neuron", "Chloride entry makes the inside more negative.")]),
    ],
    thresholds: null,
    refs: ["Standard neurochemistry: synthesis sites, precursors, receptor actions"],
  },
  {
    id: "sb-core-03",
    title: "Which sleep stage?",
    topic: "neuroscience",
    difficulty: 2,
    module: "brain",
    objective: "Place EEG signs, events and patterns of the night in N1, N2, N3 or REM sleep.",
    exams: exams("all"),
    groups: [
      g("sleep-n1", "N1", [it("Theta waves as you drift off", "Theta replaces alpha at sleep onset."), it("Sudden hypnic jerks", "These muscle twitches happen as sleep begins."), it("Lightest sleep, the easiest to wake from", "N1 is the transition into sleep."), it("Only about 5 percent of the night", "N1 is short, a few minutes at each onset.")]),
      g("sleep-n2", "N2", [it("Sleep spindles from the thalamus", "Spindles are the sign of N2."), it("K complexes on the EEG", "K complexes are large single waves of N2."), it("About half of an adult's sleep", "N2 takes up the largest share of the night."), it("Heart rate and body temperature start to fall", "The body settles further in N2.")]),
      g("sleep-n3", "N3", [it("Large, slow delta waves", "Delta waves define slow wave sleep."), it("Sleepwalking and night terrors begin here", "Both are arousal problems from deep NREM sleep."), it("Most growth hormone is released", "The biggest growth hormone pulse comes in early slow wave sleep."), it("Mostly in the first half of the night", "Deep sleep falls off as the night goes on.")]),
      g("sleep-rem", "REM", [it("Long, vivid, story-like dreams", "REM dreams are the most vivid and best recalled."), it("Body muscles paralysed, eyes still move", "Muscle atonia stops us acting out dreams."), it("Longer periods towards morning", "REM periods lengthen through the night."), it("EEG looks awake: paradoxical sleep", "Fast, low waves look like waking.")]),
    ],
    thresholds: null,
    refs: ["AASM sleep staging; standard sleep physiology"],
  },
];
