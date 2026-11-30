import type { Assessment, Source, Theory } from "../types";

/** Neuropsychology and rehabilitation: lobe syndromes, aphasias, head injury, stroke rehabilitation and the RCI. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };
const L = { moduleId: "neurocognitive" } as const;

export const APPLIED_NEURO: (Theory | Assessment)[] = [
  {
    id: "theory-lobe-syndromes",
    type: "theory",
    title: "Lobe syndromes: what damage to each part of the brain looks like",
    aka: ["Frontal lobe syndrome", "Dysexecutive syndrome", "Orbitofrontal", "Hemineglect", "Gerstmann syndrome", "Kluver-Bucy", "Anton syndrome", "Balint syndrome", "Prosopagnosia"],
    topic: "assessment",
    oneLine: "Each lobe has a typical pattern of loss; spotting it guides testing, safety and rehabilitation.",
    who: "Classic neurology and neuropsychology, from Broca and Luria to modern lesion studies",
    coreIdea: "Location predicts the problem: frontal for control, parietal for space and number, temporal for memory, occipital for seeing.",
    tables: [
      {
        title: "Frontal lobe: three patterns",
        table: {
          head: ["Area", "What you see", "Everyday sign"],
          rows: [
            ["Dorsolateral prefrontal", "Poor planning, set-shifting and working memory; perseveration", "Cannot organise a day; repeats the old way after the rule changes"],
            ["Orbitofrontal", "Disinhibition, impulsivity, poor social judgement", "Crude jokes, spending sprees, normal IQ"],
            ["Medial frontal and cingulate", "Apathy, little speech or movement, low drive", "Sits all day; family calls it laziness"],
          ],
        },
      },
      {
        title: "Other lobes",
        table: {
          head: ["Lobe", "Typical losses"],
          rows: [
            ["Left parietal (angular gyrus)", "Gerstmann: finger agnosia, left-right confusion, acalculia, agraphia"],
            ["Right parietal", "Left neglect, dressing and constructional problems, denial of weakness"],
            ["Medial temporal", "Cannot lay down new memories; old memories kept"],
            ["Bilateral temporal (amygdala)", "Kluver-Bucy: placidity, mouthing objects, loss of fear, sexual change"],
            ["Occipitotemporal", "Prosopagnosia: cannot recognise faces, knows people by voice"],
            ["Both occipital lobes", "Cortical blindness; Anton syndrome when the person denies being blind"],
            ["Both parieto-occipital areas", "Balint: sees one thing at a time, poor reaching, cannot shift gaze at will"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Perseveration", means: "Repeating a response or rule after it stops being right" },
      { term: "Anosognosia", means: "Not knowing about one's own deficit, common after right hemisphere damage" },
      { term: "Neglect", means: "Ignoring one side of space or body although vision may be intact" },
      { term: "Dysexecutive", means: "Trouble with planning, starting, stopping and switching" },
    ],
    inTheClinic: [
      "Frontal patients can do well on IQ tests and poorly in life; ask the family about behaviour",
      "Test neglect with a clock drawing, line bisection and cancelling targets on a page",
      "Anosognosia makes safety hard: the person may try to walk on a weak leg",
    ],
    limits: ["Real lesions cross boundaries; pure syndromes are uncommon", "Networks matter: damage to white matter or the thalamus can mimic cortical loss"],
    more: [
      { title: "Common confusion", points: ["Neglect is not a field cut: in hemianopia the person knows and turns to look", "Frontal apathy is often mistaken for depression; ask about sadness and guilt", "Normal IQ does not rule out frontal damage"] },
      { title: "How it shows up in practice", points: ["After a road accident: personality change at home, normal scores in the clinic", "After a right stroke: eats half the plate, bumps into the left door frame", "A shopkeeper who suddenly cannot add bills or write receipts"] },
    ],
    example: {
      title: "A changed man after a road accident",
      lines: [
        "Rakesh, 32, Pune: since a head injury he jokes crudely with strangers and spent his savings in a week.",
        "IQ is average; on testing, a go/no-go task and a gambling task show impulsive choices.",
        "Pattern: orbitofrontal. The family learns it is injury, not character.",
        "Plan: external rules (a spending limit with his wife), cue cards for social settings, and family support.",
      ],
    },
    links: { ...L, related: ["assess-neuropsych", "assess-aphasia", "assess-brain-injury-rehab"] },
    source: SRC,
    keywords: ["lobe", "frontal", "dorsolateral", "orbitofrontal", "perseveration", "neglect", "gerstmann", "kluver bucy", "prosopagnosia", "anton", "balint", "anosognosia"],
  },
  {
    id: "assess-aphasia",
    type: "assessment",
    title: "Aphasias: sorting by fluency, understanding and repetition",
    aka: ["Aphasia", "Broca's aphasia", "Wernicke's aphasia", "Conduction aphasia", "Transcortical aphasia", "Anomic aphasia", "Global aphasia"],
    topic: "assessment",
    oneLine: "Ask three questions: is speech fluent, does the person understand, can they repeat? The answers name the aphasia.",
    measures: "The pattern of language loss after brain injury, usually in the left hemisphere",
    measuresLabel: "Covers",
    whoFills: "clinician",
    tables: [
      {
        title: "Three questions, eight aphasias",
        table: {
          head: ["Aphasia", "Fluent?", "Understands?", "Repeats?"],
          rows: [
            ["Broca's", "No", "Mostly", "No"],
            ["Wernicke's", "Yes", "No", "No"],
            ["Conduction", "Yes", "Yes", "No"],
            ["Global", "No", "No", "No"],
            ["Transcortical motor", "No", "Yes", "Yes"],
            ["Transcortical sensory", "Yes", "No", "Yes"],
            ["Mixed transcortical", "No", "No", "Yes"],
            ["Anomic", "Yes", "Yes", "Yes, with word-finding pauses"],
          ],
        },
      },
    ],
    sections: [
      { title: "Quick bedside check", steps: true, points: ["Listen to free speech: rate, effort, grammar, wrong words", "Give a one-step, then a three-step command", "Ask them to repeat a short, then a long phrase", "Ask them to name a pen, a watch strap and a button", "Ask them to read and write a short sentence"] },
      { title: "Where the damage usually is", points: ["Broca's: left inferior frontal gyrus", "Wernicke's: left superior temporal gyrus", "Conduction: arcuate fasciculus and supramarginal area", "Transcortical: watershed areas around the language zone, sparing it"] },
    ],
    useWhen: ["Speech or understanding changes after a stroke, head injury, tumour or in dementia"],
    cautions: ["Test in the person's own first language; bilingual patients can differ by language", "Hearing loss and low schooling can look like poor understanding", "Wernicke's aphasia can be mistaken for psychosis: check for a sudden onset and stroke signs"],
    more: [
      { title: "Common confusion", points: ["Aphasia is a language problem; dysarthria is slurred speech from weak muscles", "Repetition is the tell for transcortical aphasias: it is kept", "Broca's patients know their errors and get frustrated; Wernicke's often do not"] },
      { title: "Who helps", points: ["A speech-language pathologist leads language therapy", "The psychologist tests thinking without relying on words, and supports mood", "Family learns short sentences, yes or no questions, gestures and pictures"] },
    ],
    example: {
      title: "Fluent but cannot repeat",
      lines: [
        "Mr Iyer, 62, Chennai, after a stroke: fluent speech, follows three-step commands.",
        "Asked to repeat 'no ifs, ands or buts', he says 'no its, and bets' and is annoyed with himself.",
        "Fluent, understands, cannot repeat: conduction aphasia.",
        "Report to the team and refer to the speech-language pathologist; check mood, as frustration is high.",
      ],
    },
    links: { ...L, related: ["theory-lobe-syndromes", "assess-neuropsych"] },
    source: SRC,
    keywords: ["aphasia", "broca", "wernicke", "conduction", "transcortical", "anomic", "global", "repetition", "fluency", "arcuate fasciculus", "dysarthria"],
  },
  {
    id: "assess-brain-injury-rehab",
    type: "assessment",
    title: "Head injury and stroke: severity, recovery and rehabilitation",
    aka: ["Traumatic brain injury", "TBI", "Glasgow Coma Scale", "Post-traumatic amnesia", "PTA", "GOAT", "Neurorehabilitation", "Rehabilitation Council of India", "RCI"],
    topic: "assessment",
    oneLine: "Severity comes from the coma score and the length of post-traumatic amnesia; rehabilitation sets real-life goals and works around losses.",
    measures: "How badly the brain was hurt, what the person can now do, and how to help them return to life",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Grading a head injury",
        table: {
          head: ["Measure", "Mild", "Moderate", "Severe"],
          rows: [
            ["Glasgow Coma Scale, lowest score 3, highest 15", "13 to 15", "9 to 12", "3 to 8"],
            ["Post-traumatic amnesia", "Up to an hour", "1 to 24 hours", "1 to 7 days; longer is very severe"],
          ],
        },
      },
      {
        title: "Rehabilitation approaches",
        table: {
          head: ["Approach", "Example"],
          rows: [
            ["Restitution: retrain the function", "Practice for attention; constraint-induced therapy for a weak arm"],
            ["Compensation: work around it", "Diary, phone alarms, checklists, labelled cupboards"],
            ["Errorless learning", "Teach a PIN without letting wrong guesses happen"],
            ["Environment change", "Clear routines, fewer distractions, safety at home"],
            ["Holistic programmes", "Group work on awareness, mood, identity and return to work"],
          ],
        },
      },
    ],
    sections: [
      { title: "Who does what", points: ["Neurologist or physiatrist leads medical care", "Physiotherapist and occupational therapist work on movement and daily tasks", "Speech-language pathologist works on language and swallowing", "Psychologist tests thinking, treats mood and anxiety, supports the family", "In India, rehabilitation professionals train and register under the Rehabilitation Council of India"] },
    ],
    useWhen: ["After any head injury with confusion, and after a stroke, to plan return home, to study or to work"],
    cautions: ["Track PTA daily, for example with the Galveston test; do formal testing after it ends", "Depression after stroke is common and slows recovery: screen for it and for suicidal thoughts", "Never change medicines; raise side effects and seizures with the doctor"],
    more: [
      { title: "Common confusion", points: ["Mild head injury symptoms usually settle within weeks to a few months", "A normal scan does not mean normal thinking", "Retrograde amnesia is loss before the injury; PTA is the time after it when new memories fail"] },
      { title: "The RCI and the rehabilitation professional", points: ["The Rehabilitation Council of India was set up by a 1992 Act", "It recognises courses and keeps the Central Rehabilitation Register", "Clinical and rehabilitation psychologists and special educators are among those registered", "Working as one of these professionals without registration is not allowed", "Registration is renewed with continuing education; check the current rules"] },
    ],
    example: {
      title: "A biker with three days of amnesia",
      lines: [
        "Vikram, 24, near Indore, motorbike crash, GCS 11 at the scene, PTA three days: severe by PTA.",
        "At three months: slow, forgets appointments, irritable, wants to return to his job at a call centre.",
        "Testing shows slow processing and poor recall; reasoning is intact.",
        "Plan: phone alarms and a work diary, a graded return to work, anger management, and family sessions.",
      ],
    },
    links: { ...L, related: ["assess-neuropsych", "theory-lobe-syndromes", "assess-law-rpwd"] },
    source: SRC,
    keywords: ["head injury", "tbi", "gcs", "glasgow", "post traumatic amnesia", "pta", "goat", "stroke rehabilitation", "errorless learning", "compensation", "rci", "rehabilitation council", "crr"],
  },
];
