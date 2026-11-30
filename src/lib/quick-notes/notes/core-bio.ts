import type { Source, Theory } from "../types";

/** Biological psychology and neuroscience: neurons, transmitters, brain regions, sleep, hormones and body signals. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Quick Notes builder, against standard biopsychology textbooks", checkedOn: "2026-11-29", clinician: "pending" };

const confusions = (points: string[]) => ({ title: "Common confusions", points });

export const CORE_BIO: Theory[] = [
  {
    id: "theory-neuron-synapse",
    type: "theory",
    title: "The neuron, the action potential and the synapse",
    aka: ["Neuron", "Action potential", "Resting potential", "Synapse", "Myelin", "Saltatory conduction", "Nerve impulse", "Refractory period", "EPSP", "IPSP"],
    topic: "basics",
    oneLine: "A neuron adds up its inputs, fires an all or none spike down its axon, and passes the message on as a chemical at the synapse.",
    who: "Ramon y Cajal (the neuron doctrine), Hodgkin and Huxley (the spike), Sherrington (the synapse)",
    coreIdea: "Inside a neuron the message is electrical; between neurons it is chemical.",
    tables: [
      {
        title: "Parts of a neuron",
        table: {
          head: ["Part", "Job"],
          rows: [
            ["Dendrites", "Receive messages from other neurons"],
            ["Cell body (soma)", "Holds the nucleus, keeps the cell alive, adds up inputs"],
            ["Axon hillock", "Trigger zone: the spike starts here if the threshold is reached"],
            ["Axon", "Carries the spike away from the cell body"],
            ["Myelin sheath", "Fatty wrap from oligodendrocytes (brain) or Schwann cells (nerves)"],
            ["Nodes of Ranvier", "Gaps in the myelin where the spike is renewed"],
            ["Axon terminals", "Release the transmitter into the synaptic cleft"],
          ],
        },
      },
      {
        title: "One action potential, step by step",
        table: {
          head: ["Phase", "What happens"],
          rows: [
            ["Resting", "Inside is negative, about minus 70 mV; the sodium potassium pump keeps it so"],
            ["Threshold", "Inputs push it to about minus 55 mV and voltage gated sodium channels open"],
            ["Depolarisation", "Sodium rushes in; the inside swings positive, to about plus 30 to 40 mV"],
            ["Repolarisation", "Sodium channels close, potassium flows out, the inside turns negative again"],
            ["Hyperpolarisation", "A brief dip below resting while potassium channels close slowly"],
            ["Refractory period", "Absolute: no new spike at all. Relative: only a stronger input fires one"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "All or none law", means: "A spike either fires fully or not at all; strength is coded by how often it fires" },
      { term: "EPSP and IPSP", means: "Small graded changes that make firing more or less likely; they add up" },
      { term: "Summation", means: "Spatial: many inputs at once. Temporal: one input fired fast" },
      { term: "Saltatory conduction", means: "The spike jumps from node to node on myelinated axons, which is faster" },
      { term: "Synaptic cleft", means: "The gap the transmitter crosses to reach receptors on the next cell" },
      { term: "Reuptake", means: "The sending cell pulls the transmitter back in, ending its effect" },
      { term: "Neuroplasticity", means: "Synapses strengthen with use (long term potentiation) and weaken with disuse" },
    ],
    inTheClinic: [
      "Many psychiatric medicines act at the synapse: SSRIs block reuptake, antipsychotics block receptors",
      "Multiple sclerosis strips myelin, so signals slow or fail: weakness, numbness, blurred vision",
      "Local anaesthetics block sodium channels, so no spike can carry pain from that area",
      "Learning and therapy change synapses; this is the biology behind 'practice changes the brain'",
    ],
    limits: [
      "Glial cells were long seen as glue; they also tune synapses, clear transmitter and form myelin",
      "Some synapses are electrical (gap junctions) and pass current directly, without a transmitter",
    ],
    more: [
      confusions([
        "Graded potentials fade with distance and add up; action potentials do not fade and do not add up",
        "A stronger stimulus does not make a bigger spike. It makes spikes come faster, and recruits more neurons",
        "Hyperpolarisation makes firing less likely. Depolarisation makes it more likely",
        "Afferent neurons carry messages to the brain (sensory); efferent carry them out (motor)",
      ]),
    ],
    example: {
      title: "Why a dentist's injection numbs only one side",
      lines: [
        "Lidocaine is injected near the nerve that serves the lower teeth on one side",
        "It blocks voltage gated sodium channels in that nerve's axons",
        "Without sodium rushing in, no action potential can start or travel",
        "Pain receptors in the tooth still respond, but the message never reaches the brain",
        "The other side, with its own nerve, still feels everything",
      ],
    },
    links: { moduleId: "brain", summaryId: "neuroscience", related: ["theory-neurotransmitters", "theory-brain-regions"] },
    source: SRC,
    keywords: ["axon", "dendrite", "soma", "sodium", "potassium", "depolarisation", "repolarisation", "node of Ranvier", "oligodendrocyte", "Schwann", "glia", "long term potentiation"],
  },
  {
    id: "theory-neurotransmitters",
    type: "theory",
    title: "Neurotransmitters and what they do",
    aka: ["Neurotransmitter", "Dopamine", "Serotonin", "Noradrenaline", "Norepinephrine", "Acetylcholine", "GABA", "Glutamate", "Endorphins", "Receptors"],
    topic: "basics",
    oneLine: "A handful of chemical messengers, each made in a few centres, shape movement, mood, reward, sleep, memory and pain.",
    who: "Otto Loewi (first transmitter shown, in the frog heart), Arvid Carlsson (dopamine)",
    coreIdea: "A transmitter's effect depends on the receptor it meets, not only on the chemical itself.",
    tables: [
      {
        title: "The main messengers",
        table: {
          head: ["Transmitter", "Made mainly in", "Linked to", "When it goes wrong"],
          rows: [
            ["Dopamine", "Substantia nigra, ventral tegmental area", "Movement, reward, motivation", "Too little in the striatum: Parkinson's. Excess: psychosis"],
            ["Serotonin", "Raphe nuclei", "Mood, sleep, appetite, impulse control", "Low activity linked to depression and anxiety"],
            ["Noradrenaline", "Locus coeruleus", "Alertness, arousal, fight or flight", "Raised in panic and mania; low in some depression"],
            ["Acetylcholine", "Nucleus basalis, and at nerve to muscle", "Memory, attention, muscle action", "Lost early in Alzheimer's disease"],
            ["GABA", "Interneurons across the brain", "The main brake: calms and inhibits", "Too little: anxiety, seizures"],
            ["Glutamate", "Across the cortex", "The main accelerator: learning and memory", "Excess kills neurons (excitotoxicity)"],
            ["Endorphins", "Pituitary and brain", "Natural pain relief, pleasure", "Opioid drugs act on the same receptors"],
          ],
        },
      },
      {
        title: "Four dopamine pathways",
        table: {
          head: ["Pathway", "From and to", "Job"],
          rows: [
            ["Nigrostriatal", "Substantia nigra to striatum", "Smooth movement"],
            ["Mesolimbic", "Ventral tegmental area to nucleus accumbens", "Reward; overactive in positive symptoms"],
            ["Mesocortical", "Ventral tegmental area to prefrontal cortex", "Thinking, motivation; underactive in negative symptoms"],
            ["Tuberoinfundibular", "Hypothalamus to pituitary", "Holds back prolactin"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Agonist", means: "A drug that copies or boosts a transmitter's action" },
      { term: "Antagonist", means: "A drug that blocks the receptor so the transmitter cannot act" },
      { term: "Ionotropic receptor", means: "A channel that opens at once when the transmitter binds: fast" },
      { term: "Metabotropic receptor", means: "Works through G proteins and second messengers: slower, longer" },
      { term: "Autoreceptor", means: "A receptor on the sending cell that tells it to release less" },
      { term: "Precursor", means: "The building block: tyrosine for dopamine, tryptophan for serotonin" },
    ],
    inTheClinic: [
      "Antipsychotics block D2 receptors; on the nigrostriatal path this causes stiffness and tremor",
      "Blocking the tuberoinfundibular path raises prolactin: missed periods, breast milk, low libido",
      "Donepezil slows the breakdown of acetylcholine, for mild to moderate Alzheimer's disease",
      "Benzodiazepines strengthen GABA; with alcohol, which also acts on GABA, breathing can slow dangerously",
    ],
    limits: [
      "The 'low serotonin causes depression' story is too simple; antidepressants take weeks though levels rise in hours",
      "Most behaviours involve many transmitters at once; one chemical rarely equals one feeling",
    ],
    more: [
      confusions([
        "Adrenaline is mainly a hormone from the adrenal medulla; noradrenaline is the main brain transmitter of the pair",
        "Dopamine is not a 'pleasure chemical' so much as a 'wanting' and learning signal for reward",
        "Glutamate excites and GABA inhibits; GABA is made from glutamate",
        "Melatonin is made from serotonin in the pineal gland; it is a hormone, not a brain transmitter",
      ]),
    ],
    example: {
      title: "Stiffness after a new tablet",
      lines: [
        "Raju, 24, started haloperidol in a Kolkata ward a week ago for voices",
        "His family notice a fixed face, shuffling steps and a hand tremor",
        "Haloperidol blocks D2 receptors strongly, including on the nigrostriatal pathway",
        "Less dopamine action in the striatum gives a Parkinson-like picture",
        "The psychologist notes it and tells the psychiatrist, who may lower the dose or add a medicine",
      ],
    },
    links: { moduleId: "brain", summaryId: "neuroscience", related: ["theory-neuron-synapse", "pharm-antipsychotic-movement", "pharm-antidepressants"] },
    source: SRC,
    keywords: ["D2", "nigrostriatal", "mesolimbic", "mesocortical", "tuberoinfundibular", "prolactin", "raphe", "locus coeruleus", "tryptophan", "tyrosine", "excitotoxicity", "agonist", "antagonist"],
  },
  {
    id: "theory-brain-regions",
    type: "theory",
    title: "Brain regions and their jobs",
    aka: ["Lobes of the brain", "Frontal lobe", "Temporal lobe", "Parietal lobe", "Occipital lobe", "Limbic system", "Hippocampus", "Amygdala", "Hypothalamus", "Cerebellum", "Broca", "Wernicke", "Split brain"],
    topic: "basics",
    oneLine: "Four lobes on each side, a limbic ring for memory and emotion, deep centres for movement and drives, and a brainstem that keeps us alive.",
    who: "Broca and Wernicke (language), Penfield (mapping), Sperry and Gazzaniga (split brain)",
    coreIdea: "Jobs are localised to regions, but every behaviour needs networks that link them.",
    tables: [
      {
        title: "The four lobes",
        table: {
          head: ["Lobe", "Key areas", "Damage may cause"],
          rows: [
            ["Frontal", "Motor cortex, Broca's area, prefrontal cortex", "Weakness, halting speech, poor planning, disinhibition"],
            ["Parietal", "Somatosensory cortex, angular gyrus", "Numbness, neglect of one side, trouble with maths and writing"],
            ["Temporal", "Auditory cortex, Wernicke's area, hippocampus", "Poor understanding of speech, new memories fail to form"],
            ["Occipital", "Primary visual cortex", "Loss of half the visual field, cortical blindness"],
          ],
        },
      },
      {
        title: "Below the cortex",
        table: {
          head: ["Structure", "Main job"],
          rows: [
            ["Hippocampus", "Turns new experiences into lasting memories"],
            ["Amygdala", "Spots threat, tags memories with emotion, drives fear"],
            ["Thalamus", "Relay station for every sense except smell"],
            ["Hypothalamus", "Hunger, thirst, temperature, sex, the body clock, the pituitary"],
            ["Basal ganglia", "Starting and smoothing movement, habits"],
            ["Cerebellum", "Balance, coordination, timing, motor learning"],
            ["Brainstem", "Breathing, heart rate, sleep and wake (reticular formation)"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Contralateral control", means: "Each side of the brain controls and feels the opposite side of the body" },
      { term: "Lateralisation", means: "Language sits mostly in the left hemisphere in about 95 percent of right handers" },
      { term: "Corpus callosum", means: "The thick band that links the two hemispheres" },
      { term: "Broca's aphasia", means: "Slow, effortful speech with good understanding" },
      { term: "Wernicke's aphasia", means: "Fluent speech that makes little sense, with poor understanding" },
      { term: "Papez circuit", means: "A loop through hippocampus, mammillary bodies, thalamus and cingulate" },
      { term: "Neglect", means: "Ignoring one side of space, usually the left after right parietal damage" },
    ],
    inTheClinic: [
      "Frontal injury after a road accident can change personality while IQ scores stay normal",
      "Thiamine lack in heavy drinkers damages the mammillary bodies: Korsakoff's memory loss",
      "Medial temporal damage shows as poor delayed recall on memory tests, with intact attention",
      "Ask which hand a patient writes with before reading language test results",
    ],
    limits: [
      "Phrenology wrongly mapped traits to skull bumps; modern mapping relies on lesions and imaging",
      "Left brain and right brain personalities are a myth; both sides work together in daily life",
    ],
    more: [
      confusions([
        "Broca's area is in the frontal lobe; Wernicke's is in the temporal lobe. Broca's is about producing speech",
        "The hypothalamus controls the pituitary; the thalamus is the sensory relay. They are different",
        "Split brain patients do not have two personalities; their deficits show only in special lab tasks",
        "The limbic system is a set of linked structures, not one place",
      ]),
    ],
    example: {
      title: "Mr Kulkarni after a stroke",
      lines: [
        "A 62-year-old in Nagpur wakes with a weak right arm and right side of the face",
        "He understands questions and nods, but speaks slowly in short, broken phrases",
        "Right sided weakness means the left hemisphere; halting speech with good understanding means Broca's",
        "Both point to the left frontal lobe, near the motor strip",
        "Speech therapy and family training are part of rehabilitation; mood is checked too, as depression is common",
      ],
    },
    links: { moduleId: "brain", summaryId: "neuroscience", related: ["theory-neuron-synapse", "theory-neurotransmitters", "theory-memory-models"] },
    source: SRC,
    keywords: ["cortex", "prefrontal", "Phineas Gage", "aphasia", "corpus callosum", "Sperry", "basal ganglia", "brainstem", "reticular", "thalamus", "Korsakoff", "localisation"],
  },
  {
    id: "theory-sleep-circadian",
    type: "theory",
    title: "Sleep stages and the body clock",
    aka: ["Sleep stages", "REM sleep", "NREM", "Slow wave sleep", "Circadian rhythm", "Suprachiasmatic nucleus", "Melatonin", "Hypnogram", "EEG waves", "Two process model"],
    topic: "basics",
    oneLine: "Sleep cycles about every 90 minutes through light, deep and REM sleep, timed by a body clock and a building need for sleep.",
    who: "Aserinsky and Kleitman (REM, 1953), Dement (sleep cycles), Borbely (two process model)",
    coreIdea: "When we sleep is set by the clock (process C); how much we need is set by time awake (process S).",
    tables: [
      {
        title: "The stages",
        table: {
          head: ["Stage", "EEG", "What else"],
          rows: [
            ["Awake, eyes closed", "Alpha waves", "Relaxed, drowsy"],
            ["N1", "Theta waves", "Light; drifting off; hypnic jerks"],
            ["N2", "Sleep spindles and K complexes", "About half of adult sleep"],
            ["N3 (slow wave)", "Delta waves", "Deepest; growth hormone; sleepwalking and night terrors arise here"],
            ["REM", "Fast, low waves, like waking", "Vivid dreams, rapid eye movements, body muscles paralysed"],
          ],
        },
      },
      {
        title: "Across the night and the lifespan",
        table: {
          head: ["Pattern", "Detail"],
          rows: [
            ["First half of the night", "More N3 deep sleep"],
            ["Second half", "Longer REM periods, so dreams near waking"],
            ["Newborns", "Sleep about 16 hours, half of it REM"],
            ["Teenagers", "Body clock shifts later: sleepy late, hard to wake early"],
            ["Older adults", "Less N3, more waking at night, earlier bed and wake times"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Suprachiasmatic nucleus", means: "The master clock in the hypothalamus, set by light through the eyes" },
      { term: "Melatonin", means: "Hormone from the pineal gland, released in darkness, signals night" },
      { term: "Zeitgeber", means: "A time cue that resets the clock, mainly light, also meals and activity" },
      { term: "Adenosine", means: "Builds up while awake and drives sleep pressure; caffeine blocks it" },
      { term: "Paradoxical sleep", means: "Another name for REM: the brain looks awake while the body is still" },
      { term: "REM rebound", means: "Extra REM after REM loss, for example after stopping alcohol" },
    ],
    inTheClinic: [
      "Early waking at 3 or 4 am is a classic sign of melancholic depression; ask about it",
      "Shift workers and call centre staff are at risk of insomnia, low mood and weight gain",
      "Night terrors in children come from N3 early in the night and are rarely remembered",
      "Sleep hygiene and CBT for insomnia are first-line before sleeping tablets",
    ],
    limits: [
      "The purpose of REM is still debated: memory, emotion processing and brain development are leading ideas",
      "Stage counts changed: the old stages 3 and 4 are now combined as N3",
    ],
    more: [
      confusions([
        "Dreams happen in NREM too, but REM dreams are longer, stranger and better remembered",
        "Nightmares come from REM in the second half of the night; night terrors from N3 in the first",
        "Melatonin does not knock you out; it tells the body that night has come",
        "Alpha is relaxed wakefulness, not sleep; theta marks the start of sleep",
      ]),
    ],
    example: {
      title: "A student who cannot sleep before 3 am",
      lines: [
        "Priya, 19, in a Bengaluru hostel, studies on her phone till 2 am and misses morning classes",
        "On holidays she sleeps 3 am to 11 am and wakes refreshed",
        "Sleep is normal in length but shifted late: a delayed sleep phase pattern",
        "Bright screens at night hold back melatonin and push her clock later",
        "Plan: morning daylight, fixed wake time, screens off an hour before bed, shift bedtime earlier slowly",
      ],
    },
    links: { moduleId: "brain", summaryId: "dsm-elimination-sleep", related: ["therapy-sleep", "theory-hormones-stress"] },
    source: SRC,
    keywords: ["delta", "theta", "alpha", "spindles", "K complex", "pineal", "jet lag", "shift work", "insomnia", "Borbely", "process S", "process C", "90 minutes"],
  },
  {
    id: "theory-hormones-stress",
    type: "theory",
    title: "Hormones, stress and body signals",
    aka: ["Endocrine system", "HPA axis", "Cortisol", "Fight or flight", "General adaptation syndrome", "Selye", "Autonomic nervous system", "Psychophysiology", "Galvanic skin response", "Polygraph", "Biofeedback"],
    topic: "basics",
    oneLine: "Stress switches on the fast sympathetic system and the slower HPA axis; the body's signals can be measured and even trained.",
    who: "Walter Cannon (fight or flight), Hans Selye (general adaptation syndrome)",
    coreIdea: "Short stress helps us act; long, unbroken stress wears the body down.",
    tables: [
      {
        title: "Two stress routes",
        table: {
          head: ["Route", "Path", "Speed", "Effect"],
          rows: [
            ["Sympathetic adrenal medullary", "Hypothalamus, sympathetic nerves, adrenal medulla", "Seconds", "Adrenaline: fast heart, sweating, wide pupils"],
            ["HPA axis", "Hypothalamus (CRH), pituitary (ACTH), adrenal cortex", "Minutes", "Cortisol: raises blood sugar, dampens immunity"],
          ],
        },
      },
      {
        title: "Selye's general adaptation syndrome",
        table: {
          head: ["Stage", "What happens"],
          rows: [
            ["Alarm", "Shock, then the body mobilises: adrenaline and cortisol surge"],
            ["Resistance", "The body copes at a high cost; stress hormones stay raised"],
            ["Exhaustion", "Reserves run out: illness, fatigue, low mood"],
          ],
        },
      },
      {
        title: "Measuring the body",
        table: {
          head: ["Measure", "What it picks up"],
          rows: [
            ["Skin conductance (GSR)", "Sweating from sympathetic arousal"],
            ["Heart rate variability", "Balance of the sympathetic and parasympathetic systems"],
            ["EEG", "Electrical rhythms of the cortex"],
            ["EMG", "Muscle tension"],
            ["Salivary cortisol", "HPA activity, highest soon after waking"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Sympathetic system", means: "Readies the body for action: heart up, digestion down" },
      { term: "Parasympathetic system", means: "Rest and digest: slows the heart, restores the body" },
      { term: "Negative feedback", means: "Cortisol tells the hypothalamus and pituitary to release less" },
      { term: "Allostatic load", means: "The wear and tear from stress systems being switched on too often" },
      { term: "Oxytocin", means: "Hormone of birth, breastfeeding and bonding, from the posterior pituitary" },
      { term: "Biofeedback", means: "Seeing one's own body signal on a screen to learn to change it" },
    ],
    inTheClinic: [
      "Thyroid problems mimic mood and anxiety disorders; ask whether thyroid tests were done",
      "Long term stress links to high blood pressure, diabetes and slower wound healing",
      "Biofeedback with skin conductance or muscle tension helps tension headache and anxiety",
      "Slow breathing at about six breaths a minute raises heart rate variability and calms arousal",
    ],
    limits: [
      "Polygraph 'lie detection' measures arousal, not lying; anxious honest people can fail it",
      "Selye's model fits physical stressors better than it fits how people appraise stress",
    ],
    more: [
      confusions([
        "The adrenal medulla makes adrenaline; the adrenal cortex makes cortisol",
        "Cortisol is not always harmful: it rises every morning and helps us wake",
        "The posterior pituitary stores hormones made in the hypothalamus (oxytocin, vasopressin)",
        "Fight or flight is Cannon's idea; the general adaptation syndrome is Selye's",
      ]),
    ],
    example: {
      title: "Exam stress in a final year student",
      lines: [
        "Aman, 21, in Chandigarh, has headaches, poor sleep and colds every exam season",
        "His heart races and palms sweat when he opens a question paper",
        "The racing heart and sweat are the fast sympathetic route; repeated colds hint at long cortisol rise",
        "In GSR biofeedback he watches his skin conductance fall as he breathes slowly",
        "He practises daily for four weeks and uses the breathing before each paper",
      ],
    },
    links: { moduleId: "motivation-emotion", summaryId: "neuroscience", related: ["theory-neurotransmitters", "theory-sleep-circadian", "theory-emotion"] },
    source: SRC,
    keywords: ["CRH", "ACTH", "cortisol", "adrenaline", "adrenal", "pituitary", "thyroid", "skin conductance", "EMG", "heart rate variability", "alarm", "resistance", "exhaustion"],
  },
];
