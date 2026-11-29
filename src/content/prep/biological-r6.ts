import type { PrepQuestion } from "@/lib/prep/types";
import { ALL, NMS, qx } from "./qbx3-kit";
import { CORE_FIGS } from "./visuals/core-figs";

const spike = CORE_FIGS.find((c) => c.id === "fig-action-potential")!.v;
const withFig = (q: PrepQuestion, visual: PrepQuestion["visual"]): PrepQuestion => ({ ...q, visual });

/** Biological r6: conduction, glia, neurotrophins, plasticity, immunity and stress, and the body clock. */
const { mcq, ar, st } = qx("biological", NMS, "brain");

export const QUESTIONS_R6: PrepQuestion[] = [
  withFig(mcq("bio-r6-01", "neurons-conduction", 1,
    "During the absolute refractory period of a neuron,",
    ["no stimulus, however strong, can start a new action potential", "only a stronger than usual stimulus can start a new spike", "the membrane rests at its normal resting potential", "potassium channels are fully closed and sodium flows out"], 0,
    "In the absolute refractory period the voltage gated sodium channels are inactivated, so no new spike is possible at any strength. Firing again with a stronger stimulus describes the relative refractory period that follows. The membrane is not at rest then; it is still repolarising. Sodium flows in, not out, and potassium channels are open during repolarisation.",
    { exams: ALL, ref: "Standard neurophysiology" }), spike),
  mcq("bio-r6-02", "neurons-conduction", 2,
    "Which change would speed up conduction along an unmyelinated axon?",
    ["Making the axon narrower", "Making the axon wider", "Cooling the axon a little", "Blocking its sodium channels"], 1,
    "A wider axon has lower internal resistance, so current spreads further and faster; the squid giant axon is the classic example. A narrower axon conducts more slowly. Cooling slows the opening of channels and slows conduction. Blocking sodium channels, as local anaesthetics do, stops conduction altogether.",
    { exams: ALL, ref: "Hodgkin and Huxley; standard neurophysiology" }),
  mcq("bio-r6-03", "neurons-glia", 2,
    "In the brain and spinal cord, the cells that form myelin are",
    ["Schwann cells", "astrocytes", "oligodendrocytes", "microglia"], 2,
    "Oligodendrocytes wrap myelin around axons in the central nervous system, and one cell can myelinate many axons. Schwann cells do this job in the peripheral nerves. Astrocytes support neurons, regulate the chemical environment and help form the blood brain barrier. Microglia are the brain's immune cells.",
    { exams: ALL, ref: "Standard neuroanatomy" }),
  mcq("bio-r6-04", "neurons-neurotrophins", 3,
    "Brain derived neurotrophic factor (BDNF) is best described as a protein that",
    ["blocks the reuptake of serotonin at the synapse", "carries oxygen from the blood into the neurons", "breaks down acetylcholine after its release", "supports the survival and growth of neurons and synapses"], 3,
    "BDNF is a neurotrophin that helps neurons survive, grow and form synapses, and it supports long term potentiation. Lower levels have been linked with stress and depression, and exercise raises it. Blocking serotonin reuptake is what SSRIs do. Oxygen is carried by haemoglobin in red cells. Acetylcholine is broken down by cholinesterase.",
    { ref: "Neurotrophin hypothesis of depression; standard texts" }),
  ar("bio-r6-05", "neurons-plasticity", 3,
    "Repeated, strong stimulation of a pathway in the hippocampus makes later signals along it produce larger responses.",
    "Long term potentiation depends on NMDA receptors, which let calcium in only when the cell is already depolarised and glutamate is bound.",
    0,
    "Both are true and R explains A. The NMDA receptor needs two keys, glutamate binding and depolarisation that removes its magnesium block. Calcium then enters and starts changes, such as more AMPA receptors, that strengthen the synapse. This is the leading cellular model of learning.",
    { ref: "Bliss and Lomo 1973; standard texts" }),
  st("bio-r6-06", "endocrine-pni", 3,
    "Which statements about stress and the immune system are correct?",
    [
      "Long term raised cortisol tends to suppress immune responses",
      "Students' wounds have been found to heal more slowly during exam periods",
      "Psychoneuroimmunology studies links between the mind, the nervous system and immunity",
      "Short bursts of stress always weaken immunity",
    ],
    ["1 and 3 only", "1, 2 and 3 only", "2, 3 and 4 only", "1, 2, 3 and 4"], 1,
    "Statements 1, 2 and 3 are true. Prolonged cortisol dampens immune activity, and Kiecolt-Glaser's studies found slower healing of small wounds in students during exams. Psychoneuroimmunology, named by Ader, studies these links. Statement 4 is false: brief stress can briefly boost some immune defences; it is long, unbroken stress that harms. '1 and 3 only' leaves out the true statement 2.",
    { ref: "Ader; Kiecolt-Glaser; Segerstrom and Miller 2004" }),
  mcq("bio-r6-07", "sleep-circadian", 2,
    "In a person kept in a cave without clocks or daylight, the sleep and wake cycle usually",
    ["stops having any rhythm at all", "keeps exactly a 24 hour cycle", "runs a little longer than 24 hours", "shortens to about 12 hours"], 2,
    "Without time cues the body clock free runs at slightly more than 24 hours, so sleep drifts later each day. This shows the rhythm is internal. It does not vanish, because the suprachiasmatic nucleus keeps time on its own. It does not stay exactly at 24 hours, because light is what corrects the drift each day. A 12 hour cycle is not seen.",
    { exams: ALL, ref: "Siffre; Aschoff; Czeisler 1999" }),
  mcq("bio-r6-08", "sleep-circadian", 3,
    "Flying from Delhi to London (west) is usually easier on the body clock than flying from London to Delhi because",
    ["the flight westwards is always shorter in hours", "it lengthens the day, and the free running clock finds delaying easier", "London has more daylight than Delhi all through the year", "melatonin is not released at all during long flights"], 1,
    "Flying west lengthens the day, and since the body clock naturally runs a little longer than 24 hours, delaying it is easier than advancing it, as an eastward flight demands. Flight times differ with winds, but that does not explain jet lag. London does not have more daylight all year; in winter it has much less. Melatonin is still released on flights; it is just mistimed.",
    { exams: ALL, ref: "Standard chronobiology" }),
];
