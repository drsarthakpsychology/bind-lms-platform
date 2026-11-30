import type { Source, Theory } from "../types";

/** Cognitive psychology: attention, perception, memory, learning beyond conditioning, language and thinking, intelligence. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Quick Notes builder, against standard cognitive psychology textbooks", checkedOn: "2026-11-29", clinician: "pending" };

const confusions = (points: string[]) => ({ title: "Common confusions", points });

export const CORE_COGNITIVE: Theory[] = [
  {
    id: "theory-attention",
    type: "theory",
    title: "Attention: filters, capacity and features",
    aka: ["Selective attention", "Broadbent filter model", "Treisman attenuation", "Late selection", "Cocktail party effect", "Kahneman capacity model", "Feature integration theory", "Divided attention", "Automaticity", "Stroop effect", "Inattentional blindness"],
    topic: "theory",
    oneLine: "We cannot take in everything, so attention selects: early or late, by filter or by sharing out a limited pool of effort.",
    who: "Cherry, Broadbent, Treisman, Deutsch and Deutsch, Kahneman, Posner",
    when: "1950s to 1980s",
    coreIdea: "The debate is where the bottleneck sits, and whether attention is a filter or a resource.",
    tables: [
      {
        title: "Five classic models",
        table: {
          head: ["Model", "Who", "Main claim"],
          rows: [
            ["Filter (early selection)", "Broadbent", "An all or none filter picks one channel by physical features, before meaning"],
            ["Attenuation", "Treisman", "Unattended input is turned down, not blocked; important words still get through"],
            ["Late selection", "Deutsch and Deutsch", "All input is analysed for meaning; selection happens just before the response"],
            ["Capacity (resource)", "Kahneman", "Attention is a limited pool of effort shared between tasks; arousal can enlarge it"],
            ["Feature integration", "Treisman and Gelade", "Features are seen in parallel; binding them into an object needs focused attention"],
          ],
        },
      },
      {
        title: "Kinds of attention",
        table: {
          head: ["Kind", "Example"],
          rows: [
            ["Selective", "Following one friend's voice in a noisy wedding hall"],
            ["Divided", "Driving while talking to a passenger"],
            ["Sustained (vigilance)", "A security guard watching CCTV for hours"],
            ["Shifting (switching)", "Moving between a lecture and your notes"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Dichotic listening", means: "A different message in each ear; the person repeats one aloud (shadowing)" },
      { term: "Cocktail party effect", means: "Hearing your own name in a conversation you were not following" },
      { term: "Automatic processing", means: "Fast, effortless, hard to stop, as with reading a word" },
      { term: "Stroop effect", means: "Slower to name the ink colour when the word names a different colour" },
      { term: "Inattentional blindness", means: "Missing something obvious while attending elsewhere: the gorilla study" },
      { term: "Pop-out", means: "A single feature, such as one red item among green, is found at once" },
      { term: "Conjunction search", means: "Finding a red X among red Os and green Xs: slow, item by item" },
    ],
    inTheClinic: [
      "Digit span, trail making and continuous performance tests check attention in assessment",
      "Anxiety narrows attention towards threat; depression pulls it towards loss and failure",
      "ADHD shows as poor sustained attention, not inability to attend to anything",
      "Attention training and mindfulness practice aim to make shifting attention more flexible",
    ],
    limits: [
      "Strict early filters cannot explain why your name breaks through unattended speech",
      "Capacity theory struggles to say what the resource is, and how to measure it",
    ],
    more: [
      confusions([
        "Moray found that people notice their name; Treisman explained it with attenuation and word thresholds",
        "Broadbent is early selection; Deutsch and Deutsch is late selection. Treisman sits between",
        "Feature integration theory and the attenuation model are both Treisman's, but answer different questions",
        "Practice can make tasks automatic, which is why skilled drivers can talk while driving",
      ]),
    ],
    example: {
      title: "A student who 'cannot concentrate' in the library",
      lines: [
        "Fatima, 20, in Hyderabad, reads a page and remembers nothing, with her phone face up beside her",
        "Each buzz pulls attention away: a switch cost every time she returns to the text",
        "Her reading is automatic, but understanding the text needs effortful, focused attention",
        "In Kahneman's terms, checking messages spends the same limited pool of effort",
        "Plan: phone in the bag, 25 minute blocks, a short recall note after each page",
      ],
    },
    links: { moduleId: "sensation-perception", related: ["theory-perception", "theory-memory-models"] },
    source: SRC,
    keywords: ["Cherry", "shadowing", "bottleneck", "Moray", "visual search", "vigilance", "Posner cueing", "switch cost", "multitasking", "selection"],
  },
  {
    id: "theory-perception",
    type: "theory",
    title: "Sensation and perception: thresholds, signals and organisation",
    aka: ["Psychophysics", "Absolute threshold", "Difference threshold", "Weber's law", "Signal detection theory", "Gestalt laws", "Depth cues", "Perceptual constancy", "Bottom up processing", "Top down processing", "Gibson", "Gregory"],
    topic: "theory",
    oneLine: "Sensation picks up energy; perception builds a meaningful world from it, using the input and what we already expect.",
    who: "Fechner and Weber (psychophysics), Wertheimer (Gestalt), Gibson (direct perception), Gregory (constructivist)",
    coreIdea: "What we see is a best guess built from the senses and past knowledge.",
    tables: [
      {
        title: "Measuring sensation",
        table: {
          head: ["Idea", "Meaning", "Example"],
          rows: [
            ["Absolute threshold", "The weakest input detected half the time", "A candle flame seen far away on a clear dark night"],
            ["Difference threshold (JND)", "The smallest change that can be noticed", "Telling 100 g from 102 g in the hand"],
            ["Weber's law", "The JND is a constant fraction of the starting amount", "Adding 1 candle to 10 shows; adding 1 to 100 does not"],
            ["Fechner's law", "Felt size grows with the log of the actual size", "Doubling sound energy does not double loudness"],
            ["Sensory adaptation", "Steady input stops being noticed", "No longer smelling the incense after some minutes"],
          ],
        },
      },
      {
        title: "Signal detection: four outcomes",
        table: {
          head: ["", "Says 'yes'", "Says 'no'"],
          rows: [
            ["Signal present", "Hit", "Miss"],
            ["Signal absent", "False alarm", "Correct rejection"],
          ],
        },
      },
      {
        title: "Organising the scene",
        table: {
          head: ["Principle", "What it does"],
          rows: [
            ["Figure and ground", "Splits the scene into an object and its background"],
            ["Proximity and similarity", "Groups things that are close or alike"],
            ["Closure and continuity", "Fills gaps and follows smooth lines"],
            ["Binocular depth cues", "Retinal disparity and convergence of the two eyes"],
            ["Monocular depth cues", "Linear perspective, relative size, overlap, texture gradient"],
            ["Constancy", "Size, shape and colour seem stable as the image on the eye changes"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "d prime", means: "Sensitivity: how well the signal stands out from noise" },
      { term: "Criterion (beta)", means: "Response bias: how ready the person is to say 'yes'" },
      { term: "Bottom up", means: "Driven by the input itself, feature by feature" },
      { term: "Top down", means: "Driven by expectation, context and knowledge" },
      { term: "Perceptual set", means: "A readiness to see things a certain way, shaped by context and motive" },
      { term: "Affordance", means: "Gibson: what the environment offers for action, seen directly" },
    ],
    inTheClinic: [
      "Signal detection explains why a cautious radiologist has fewer misses but more false alarms",
      "Hallucinations can be seen as top down expectation outweighing weak or noisy input",
      "Pain is a perception: attention, mood and meaning change how much it hurts",
      "Check hearing and vision before reading poor test scores as a cognitive problem",
    ],
    limits: [
      "Gestalt laws describe grouping well but explain little about the brain processes behind it",
      "Gibson and Gregory each explain some findings; most researchers now combine both directions",
    ],
    more: [
      confusions([
        "Sensitivity (d prime) and bias (criterion) are separate: a guard can be sharp yet cautious",
        "Weber's law is about noticing change; Fechner built the log law on top of it",
        "Constancy means the object seems stable; the image on the eye still changes",
        "Illusions are not failures of the eye; they show the brain's normal rules at work",
      ]),
    ],
    example: {
      title: "A night watchman and the false alarms",
      lines: [
        "A watchman at a Surat warehouse is told he will be fined for any theft he misses",
        "He now reports every shadow and rustle: many false alarms, almost no misses",
        "His eyesight has not changed, so his sensitivity is the same",
        "The fine has shifted his criterion: he says 'yes' far more readily",
        "Better lighting would raise sensitivity; changing the fines only moves the criterion",
      ],
    },
    links: { moduleId: "sensation-perception", related: ["theory-attention", "theory-brain-regions"] },
    source: SRC,
    keywords: ["JND", "Weber", "Fechner", "Stevens", "hit", "miss", "false alarm", "proximity", "closure", "binocular", "monocular", "Muller-Lyer", "Ponzo", "Ames room", "constructivist"],
  },
  {
    id: "theory-memory-models",
    type: "theory",
    title: "Memory: models, systems and forgetting",
    aka: ["Multi-store model", "Atkinson and Shiffrin", "Working memory", "Baddeley and Hitch", "Levels of processing", "Episodic memory", "Semantic memory", "Procedural memory", "Implicit memory", "Forgetting curve", "Interference", "False memory", "Amnesia", "H.M."],
    topic: "theory",
    oneLine: "Memory moves from the senses to a small working space to a vast long term store, and how deeply we process it decides what lasts.",
    who: "Ebbinghaus, Atkinson and Shiffrin, Baddeley and Hitch, Craik and Lockhart, Tulving, Loftus",
    coreIdea: "Memory is a set of systems that encode, store and retrieve; recall rebuilds rather than replays.",
    tables: [
      {
        title: "The three stores (Atkinson and Shiffrin)",
        table: {
          head: ["Store", "Holds", "For how long", "Lost by"],
          rows: [
            ["Sensory", "Large, raw copy: iconic (sight), echoic (sound)", "Under a second for sight, a few seconds for sound", "Decay"],
            ["Short term", "About 7 items, plus or minus 2; more if chunked", "About 18 to 30 seconds without rehearsal", "Displacement, decay"],
            ["Long term", "No known limit, stored mainly by meaning", "Minutes to a lifetime", "Interference, retrieval failure"],
          ],
        },
      },
      {
        title: "Long term memory systems",
        table: {
          head: ["System", "Kind", "Example"],
          rows: [
            ["Episodic", "Explicit", "Your first day at college"],
            ["Semantic", "Explicit", "Knowing Mumbai is the capital of Maharashtra"],
            ["Procedural", "Implicit", "Riding a cycle, typing"],
            ["Priming", "Implicit", "Reading a word faster after seeing it earlier"],
            ["Classical conditioning", "Implicit", "Feeling tense at a dentist's smell"],
          ],
        },
      },
      {
        title: "Why we forget",
        table: {
          head: ["Cause", "Meaning"],
          rows: [
            ["Decay", "Traces fade with time, if unused"],
            ["Proactive interference", "Old learning blocks new: your old phone number intrudes"],
            ["Retroactive interference", "New learning blocks old: a new PIN pushes out the old one"],
            ["Retrieval failure", "The memory is there but the cue is missing: tip of the tongue"],
            ["Motivated forgetting", "Freud's repression; now studied as suppression"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Chunking", means: "Grouping items into meaningful units, as in 98 765 43210" },
      { term: "Serial position effect", means: "First items (primacy) and last items (recency) are recalled best" },
      { term: "Levels of processing", means: "Meaning based (deep) processing lasts longer than sound or look (shallow)" },
      { term: "Encoding specificity", means: "Recall is best when the cues at test match those at learning" },
      { term: "Anterograde amnesia", means: "New memories cannot form after the injury, as in the patient H.M." },
      { term: "Retrograde amnesia", means: "Loss of memories from before the injury, often recent ones first" },
      { term: "Misinformation effect", means: "Leading questions change memory: 'smashed' gave higher speeds than 'hit'" },
    ],
    inTheClinic: [
      "Poor delayed recall with normal immediate recall points to a storage problem, as in Alzheimer's",
      "Poor free recall that improves with cues points to a retrieval problem, as in depression",
      "Never use leading questions with a child who may have been abused; they can shape memory",
      "Memory aids, diaries and phone alarms build on intact procedural and cued memory",
    ],
    limits: [
      "The multi-store model treats short term memory as one store; working memory splits it into parts",
      "Levels of processing is hard to test: 'deep' is often defined by the better recall it predicts",
    ],
    more: [
      confusions([
        "Short term memory is a store; working memory is a system that also works on the material",
        "Proactive means old affects new; retroactive means new affects old",
        "H.M. could still learn mirror drawing: procedural memory was spared",
        "Recognition is usually easier than recall because the item itself is a strong cue",
      ]),
    ],
    example: {
      title: "Studying for a semester exam",
      lines: [
        "Rohan in Pune reads his notes five times the night before and blanks in the hall",
        "Rereading is shallow, maintenance rehearsal; it feels familiar but builds few cues",
        "Explaining each term in his own words with an example is deep, elaborative processing",
        "Testing himself, spaced across a week, strengthens retrieval routes",
        "He also studies some topics in a quiet room like the exam hall, to match the cues",
      ],
    },
    links: { moduleId: "learning-memory", related: ["theory-learning", "theory-cognitive-learning", "theory-brain-regions"] },
    source: SRC,
    keywords: ["sensory memory", "iconic", "echoic", "rehearsal", "primacy", "recency", "phonological loop", "visuospatial sketchpad", "central executive", "episodic buffer", "Ebbinghaus", "Bartlett", "Loftus", "Tulving", "consolidation"],
  },
  {
    id: "theory-cognitive-learning",
    type: "theory",
    title: "Learning beyond conditioning: cognition and biology",
    aka: ["Latent learning", "Cognitive maps", "Tolman", "Insight learning", "Kohler", "Learned helplessness", "Seligman", "Rescorla-Wagner", "Blocking", "Taste aversion", "Garcia effect", "Preparedness", "Observational learning"],
    topic: "theory",
    oneLine: "Animals and people learn expectations, maps and insights, not only habits, and biology makes some links easier to learn.",
    who: "Tolman, Kohler, Rescorla and Wagner, Kamin, Seligman, Garcia, Bandura",
    coreIdea: "Learning is about predicting what comes next, shaped by what the species is ready to learn.",
    tables: [
      {
        title: "Key findings",
        table: {
          head: ["Finding", "Who", "What it showed"],
          rows: [
            ["Latent learning", "Tolman", "Rats explored a maze unrewarded, then ran it fast once food appeared"],
            ["Insight", "Kohler", "Chimps stacked boxes to reach bananas after a pause, not by trial and error"],
            ["Blocking", "Kamin", "A cue already predicting shock blocks learning about a new cue added to it"],
            ["Prediction error", "Rescorla and Wagner", "Learning happens only when the outcome surprises"],
            ["Taste aversion", "Garcia", "One pairing of taste and later sickness is enough, even hours apart"],
            ["Learned helplessness", "Seligman", "Dogs given shocks they could not escape later stopped trying to escape"],
            ["Observational learning", "Bandura", "Children copied a model's aggression to a Bobo doll"],
          ],
        },
      },
      {
        title: "Bandura's four steps of modelling",
        table: {
          head: ["Step", "Needs"],
          rows: [
            ["Attention", "Noticing the model"],
            ["Retention", "Remembering what was done"],
            ["Reproduction", "Being able to do it"],
            ["Motivation", "A reason to do it, such as seeing the model rewarded"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Cognitive map", means: "A mental layout of a place, learned by exploring" },
      { term: "Expectancy", means: "Learning that one event predicts another" },
      { term: "Preparedness", means: "Seligman: species learn some fears and links much more easily" },
      { term: "Vicarious reinforcement", means: "Learning from the rewards and punishments others receive" },
      { term: "Attributional style", means: "Reformulated helplessness: blaming internal, stable, global causes" },
    ],
    inTheClinic: [
      "Fears of snakes and heights are common because we are prepared to learn them",
      "Patients on chemotherapy may develop taste aversions to meals eaten before treatment",
      "Learned helplessness is one model of depression; behavioural activation works against it",
      "Modelling is used in social skills training and in exposure, where the therapist goes first",
    ],
    limits: [
      "Learned helplessness was found with uncontrollable shocks in dogs; human depression is more complex",
      "Rescorla-Wagner does not explain every finding, such as latent inhibition",
    ],
    more: [
      confusions([
        "Latent learning is Tolman's; insight learning is Kohler's",
        "Taste aversion breaks two old rules: it needs one trial and tolerates a long delay",
        "Blocking shows that pairing alone is not enough; the cue must add new information",
        "Observational learning can happen without the learner ever being reinforced",
      ]),
    ],
    example: {
      title: "A student who has stopped trying",
      lines: [
        "Kavita, 15, in Indore, failed maths twice despite tuition and now leaves papers blank",
        "She says 'I am just dumb, I will always fail every subject'",
        "Internal, stable and global: the attributional style linked to helplessness",
        "Her teacher sets small tasks she can finish, so effort leads to success again",
        "The counsellor helps her reword failures as specific and changeable",
      ],
    },
    links: { moduleId: "learning-memory", related: ["theory-learning", "theory-memory-models", "therapy-behavioural-activation"] },
    source: SRC,
    keywords: ["Tolman", "Kohler", "Kamin", "Garcia", "Seligman", "Bandura", "Bobo doll", "modelling", "prediction error", "surprise", "helplessness", "biological constraints"],
  },
  {
    id: "theory-language-thinking",
    type: "theory",
    title: "Language and thinking",
    aka: ["Language acquisition", "Chomsky", "LAD", "Universal grammar", "Sapir-Whorf hypothesis", "Linguistic relativity", "Heuristics", "Availability heuristic", "Representativeness", "Anchoring", "Framing", "Problem solving", "Functional fixedness", "Kahneman and Tversky"],
    topic: "theory",
    oneLine: "Children pick up language with striking speed; adults think with quick shortcuts that usually work and sometimes mislead.",
    who: "Skinner, Chomsky, Vygotsky, Sapir and Whorf, Newell and Simon, Kahneman and Tversky",
    coreIdea: "Language may shape thought, and most thinking runs on fast heuristics checked, sometimes, by slow reasoning.",
    tables: [
      {
        title: "How children learn language",
        table: {
          head: ["View", "Who", "Claim"],
          rows: [
            ["Learning", "Skinner", "Imitation and reinforcement shape speech"],
            ["Nativist", "Chomsky", "An inborn device (LAD) and universal grammar; speech heard is too poor to explain it"],
            ["Interactionist", "Bruner, Vygotsky", "Inborn readiness plus support from carers (LASS)"],
            ["Critical period", "Lenneberg", "Language is learned most easily before puberty"],
          ],
        },
      },
      {
        title: "Milestones",
        table: {
          head: ["Age (about)", "Stage"],
          rows: [
            ["2 to 6 months", "Cooing, then babbling"],
            ["12 months", "First words"],
            ["18 to 24 months", "Two word speech: 'mama go'"],
            ["2 to 3 years", "Telegraphic speech, then overregularisation: 'goed'"],
          ],
        },
      },
      {
        title: "Shortcuts in judgement",
        table: {
          head: ["Heuristic or bias", "Example"],
          rows: [
            ["Availability", "Fearing air travel after news of a crash, though roads are riskier"],
            ["Representativeness", "Guessing a quiet, bookish man is a librarian, ignoring base rates"],
            ["Anchoring", "A shopkeeper's first price pulls your bargain towards it"],
            ["Framing", "'90 percent survive' sounds better than '10 percent die'"],
            ["Confirmation bias", "Noticing only news that fits your view"],
            ["Functional fixedness", "Not seeing a coin as a screwdriver"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Phoneme and morpheme", means: "Smallest unit of sound; smallest unit of meaning" },
      { term: "Linguistic relativity", means: "Weak Whorf: language influences thought. Strong: language decides it" },
      { term: "Algorithm", means: "A step by step method sure to reach the answer, if slow" },
      { term: "Mental set", means: "Sticking with a method that worked before, as in Luchins' water jars" },
      { term: "System 1 and System 2", means: "Fast, automatic thinking and slow, effortful thinking" },
      { term: "Prospect theory", means: "Losses weigh more than gains of the same size" },
    ],
    inTheClinic: [
      "Clinicians are prone to anchoring on the first diagnosis; list alternatives on purpose",
      "Catastrophising in anxiety is availability gone wrong: vivid fears feel likely",
      "In a bilingual Indian family, assess a child's language in the home language too",
      "Telling a patient a treatment's success rate first (gain framing) changes the choice they make",
    ],
    limits: [
      "The strong Whorf view is not supported; colour words change memory and speed, not what is seen",
      "Heuristics are often efficient; calling every shortcut a 'bias' overstates the problem",
    ],
    more: [
      confusions([
        "Overregularisation ('goed') shows children learn rules, which argues against pure imitation",
        "Availability is about how easily examples come to mind; representativeness is about resemblance",
        "Functional fixedness is about objects; mental set is about methods",
        "Telegraphic speech drops small words but keeps word order: 'daddy car go'",
      ]),
    ],
    example: {
      title: "The doctor who anchored",
      lines: [
        "A man in a Kochi casualty is labelled 'alcohol intoxication' by the first doctor",
        "Later staff read the note and treat him as drunk; nobody checks his sugar",
        "He is hypoglycaemic: anchoring and confirmation bias kept the first label alive",
        "A slow System 2 check, 'what else could this be?', would have caught it",
        "Lesson for psychologists too: write two other explanations before you settle on one",
      ],
    },
    links: { moduleId: "thinking-language", related: ["theory-intelligence", "theory-memory-models"] },
    source: SRC,
    keywords: ["babbling", "telegraphic", "overregularisation", "LAD", "Whorf", "Tversky", "heuristic", "bias", "Duncker", "candle problem", "water jar", "Luchins", "means end analysis", "insight"],
  },
  {
    id: "theory-intelligence",
    type: "theory",
    title: "Theories of intelligence",
    aka: ["Spearman g", "Two factor theory", "Thurstone", "Primary mental abilities", "Cattell fluid and crystallised", "CHC theory", "Gardner multiple intelligences", "Sternberg triarchic", "PASS theory", "J. P. Das", "Emotional intelligence", "Flynn effect", "IQ"],
    topic: "theory",
    oneLine: "Some see one general ability behind all tests; others see many separate intelligences; most modern models stack both.",
    who: "Binet, Spearman, Thurstone, Cattell and Horn, Carroll, Guilford, Gardner, Sternberg, J. P. Das",
    coreIdea: "Test scores correlate, which suggests a general factor, yet abilities also differ in useful ways.",
    tables: [
      {
        title: "The main theories",
        table: {
          head: ["Theory", "Who", "Key idea"],
          rows: [
            ["Two factor", "Spearman", "A general factor g plus a specific factor s for each test"],
            ["Primary mental abilities", "Thurstone", "Seven abilities, such as verbal, number, space, memory, reasoning"],
            ["Fluid and crystallised", "Cattell and Horn", "Gf solves new problems and falls with age; Gc is knowledge and holds up"],
            ["Three stratum (CHC)", "Carroll", "g at the top, broad abilities below, narrow skills at the base"],
            ["Structure of intellect", "Guilford", "Operations by contents by products: up to 180 abilities"],
            ["Multiple intelligences", "Gardner", "Eight or more, such as musical, bodily, interpersonal, naturalist"],
            ["Triarchic", "Sternberg", "Analytical, creative and practical intelligence"],
            ["PASS", "J. P. Das and colleagues", "Planning, attention, simultaneous and successive processing"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Mental age", means: "Binet's level of performance compared with average children of an age" },
      { term: "Ratio IQ", means: "Mental age divided by actual age, times 100: Stern and Terman" },
      { term: "Deviation IQ", means: "Score against same age peers, mean 100 and SD 15: Wechsler" },
      { term: "Flynn effect", means: "Average IQ scores rose about 3 points a decade; gains have slowed or reversed in some countries since the 1990s" },
      { term: "Emotional intelligence", means: "Salovey and Mayer; made popular by Goleman: seeing and managing emotions" },
      { term: "Heritability", means: "Share of score differences in a group linked to genes; not true of one person" },
    ],
    inTheClinic: [
      "Intellectual disability needs low IQ and poor adaptive functioning, both from the developmental period",
      "In India, tests such as the Malin's (Indian WISC) and Bhatia battery are used; check norms and language",
      "A large gap between verbal and performance scores can hint at a learning disorder or brain injury",
      "Report IQ as a range with its confidence band, not one fixed number",
    ],
    limits: [
      "Gardner's intelligences are hard to measure and some look like talents",
      "IQ tests carry the culture they were built in; translated tests need new norms",
    ],
    more: [
      confusions([
        "Thurstone first rejected g; later work found his primary abilities themselves correlate",
        "Fluid and crystallised is Cattell's (with Horn); the three stratum model is Carroll's",
        "Heritability is about variation in a group, so it says nothing fixed about any one child",
        "The PASS model came from Luria's work on brain function and led to the Das-Naglieri CAS",
      ]),
    ],
    example: {
      title: "A farmer's son and the 'low' score",
      lines: [
        "Suresh, 12, from a village near Nashik, scores below average on a test normed in a city",
        "He runs the family's vegetable accounts in his head and fixes the pump himself",
        "The test leans on school words and timed puzzles he has rarely seen",
        "Sternberg would call his skill practical intelligence; the test missed it",
        "Retest with locally normed tools, in Marathi, and add an adaptive behaviour scale",
      ],
    },
    links: { moduleId: "thinking-language", related: ["assess-iq-india", "assess-iq-personality", "theory-language-thinking"] },
    source: SRC,
    keywords: ["g factor", "Spearman", "Thurstone", "Gf", "Gc", "Carroll", "Guilford", "Gardner", "Sternberg", "PASS", "Das", "Luria", "Binet", "Wechsler", "Flynn", "Goleman", "creativity"],
  },
];
