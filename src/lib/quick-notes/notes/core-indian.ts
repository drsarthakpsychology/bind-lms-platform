import type { Source, Theory } from "../types";

/** Indian psychology: thought traditions, yoga and mindfulness evidence, and psychology in India. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Quick Notes builder, against Indian psychology handbooks and primary texts in translation", checkedOn: "2026-11-29", clinician: "pending" };

const confusions = (points: string[]) => ({ title: "Common confusions", points });

export const CORE_INDIAN: Theory[] = [
  {
    id: "theory-indian-thought",
    type: "theory",
    title: "Indian thought traditions and the mind",
    aka: ["Indian psychology", "Samkhya", "Purusha and prakriti", "Triguna", "Sattva rajas tamas", "Antahkarana", "Manas buddhi ahamkara chitta", "Panchakosha", "Five sheaths", "Vedanta", "Bhagavad Gita", "Nishkama karma", "Buddhist psychology", "Four noble truths", "Purusharthas"],
    topic: "theory",
    oneLine: "Indian traditions see the mind as a tool of a deeper consciousness, and seek freedom from suffering through insight and practice.",
    who: "Samkhya (Kapila, Ishvarakrishna), Yoga (Patanjali), Vedanta (the Upanishads, Shankara), the Bhagavad Gita, the Buddha",
    coreIdea: "Consciousness is distinct from the mind that it lights up; suffering comes from mistaking the two.",
    tables: [
      {
        title: "Key schools",
        table: {
          head: ["Tradition", "Core idea about mind and self"],
          rows: [
            ["Samkhya", "Two realities: purusha (pure consciousness) and prakriti (matter, including mind)"],
            ["Yoga (Patanjali)", "Yoga is the stilling of the mind's fluctuations (chitta vritti nirodha)"],
            ["Advaita Vedanta", "The self (atman) is one with Brahman; the sense of separateness is ignorance"],
            ["Bhagavad Gita", "Act without clinging to results (nishkama karma); steady wisdom (sthitaprajna)"],
            ["Buddhism", "No fixed self (anatta); suffering comes from craving; the eightfold path ends it"],
            ["Jainism", "Many sided view of truth (anekantavada); non-violence; karma as subtle matter"],
            ["Ayurveda", "Three doshas (vata, pitta, kapha) and mental qualities shape health"],
          ],
        },
      },
      {
        title: "Three gunas",
        table: {
          head: ["Guna", "Quality", "In behaviour"],
          rows: [
            ["Sattva", "Clarity, balance, light", "Calm, truthful, content, wise"],
            ["Rajas", "Activity, passion, restlessness", "Ambitious, driven, craving, anxious"],
            ["Tamas", "Inertia, heaviness, dullness", "Lazy, confused, careless, sleepy"],
          ],
        },
      },
      {
        title: "Five sheaths (panchakosha, Taittiriya Upanishad)",
        table: {
          head: ["Kosha", "Made of", "Modern parallel"],
          rows: [
            ["Annamaya", "Food: the physical body", "Body and health"],
            ["Pranamaya", "Breath and vital energy", "Breathing and arousal"],
            ["Manomaya", "Mind: senses, feelings, thoughts", "Everyday mind and emotion"],
            ["Vijnanamaya", "Discernment and intellect", "Judgement, insight, values"],
            ["Anandamaya", "Bliss", "Deep peace, meaning"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Antahkarana", means: "The inner instrument: manas (sensing mind), buddhi (intellect), ahamkara (I-sense), chitta (memory store)" },
      { term: "Purusharthas", means: "Four aims of life: dharma (duty), artha (wealth), kama (pleasure), moksha (liberation)" },
      { term: "Kleshas", means: "Patanjali's five afflictions: ignorance, I-sense, attachment, aversion, clinging to life" },
      { term: "Dukkha", means: "Suffering or unsatisfactoriness, the first noble truth" },
      { term: "Anasakti", means: "Non-attachment: studied by Indian psychologists as a buffer against stress" },
      { term: "Rasa", means: "Aesthetic emotion in Bharata's Natyashastra: eight rasas such as love and fear; later writers added peace (shanta) as a ninth" },
    ],
    inTheClinic: [
      "Many Indian clients describe distress in guna, karma or dosha terms; work within their language",
      "Anasakti and the Gita's ideas of steady action are used in stress and burnout counselling",
      "Mindfulness based therapies draw on Buddhist practice, adapted into secular form",
      "Do not replace medical care with these frameworks; use them alongside evidence based care",
    ],
    limits: [
      "These are philosophies of life; few concepts have been measured with strong modern methods",
      "Translating terms such as chitta or atman into Western words loses meaning",
    ],
    more: [
      confusions([
        "Gunas (sattva, rajas, tamas) are qualities of prakriti; doshas (vata, pitta, kapha) are Ayurvedic body principles",
        "In Samkhya, buddhi is part of matter (prakriti), not consciousness; only purusha is conscious",
        "Yoga in Patanjali is a discipline of the mind, not mainly physical postures",
        "Advaita says one reality; Samkhya says two. Both are Indian, but they disagree",
      ]),
    ],
    example: {
      title: "A rajasic, restless manager",
      lines: [
        "Mr Mehta, 45, in Surat, works 14 hours, sleeps 5, and snaps at his family",
        "He says 'if I do not chase every deal, I will lose everything'",
        "In guna language his life is heavily rajasic: craving, restless activity",
        "Counselling uses the Gita's idea of doing one's duty fully without clinging to results",
        "Alongside, CBT for worry and a sleep plan; he reports less anxiety in six weeks",
      ],
    },
    links: { moduleId: "foundations", related: ["theory-yoga-mindfulness", "theory-psychology-india", "assess-culture-dhat"] },
    source: SRC,
    keywords: ["Samkhya", "purusha", "prakriti", "guna", "sattva", "rajas", "tamas", "antahkarana", "manas", "buddhi", "ahamkara", "chitta", "kosha", "Upanishad", "Gita", "anasakti", "Buddhist", "Jain", "Ayurveda", "rasa", "moksha"],
  },
  {
    id: "theory-yoga-mindfulness",
    type: "theory",
    title: "Yoga, meditation and mindfulness: practice and evidence",
    aka: ["Ashtanga yoga", "Eight limbs of yoga", "Patanjali", "Pranayama", "Dhyana", "Meditation", "Vipassana", "Mindfulness", "MBSR", "MBCT", "Kabat-Zinn", "Transcendental meditation", "Yoga research"],
    topic: "therapy",
    oneLine: "Yoga and meditation train attention and calm the stress response; mindfulness has good evidence for stress and depression relapse.",
    who: "Patanjali (Yoga Sutras), the Buddha (vipassana), S. N. Goenka, Jon Kabat-Zinn (MBSR), Segal, Williams and Teasdale (MBCT)",
    coreIdea: "Watching experience without reacting to it loosens the grip of thoughts and arousal.",
    tables: [
      {
        title: "Patanjali's eight limbs",
        table: {
          head: ["Limb", "Meaning"],
          rows: [
            ["Yama", "Restraints: non-violence, truth, non-stealing, moderation, non-greed"],
            ["Niyama", "Observances: purity, contentment, discipline, self-study, surrender"],
            ["Asana", "Steady, comfortable posture"],
            ["Pranayama", "Regulation of breath"],
            ["Pratyahara", "Withdrawing the senses from their objects"],
            ["Dharana", "Fixing attention on one point"],
            ["Dhyana", "Unbroken flow of attention: meditation"],
            ["Samadhi", "Absorption, where the sense of a separate self falls away"],
          ],
        },
      },
      {
        title: "What the evidence shows (in broad terms)",
        table: {
          head: ["Use", "Evidence"],
          rows: [
            ["MBCT after recurrent depression", "Good: lowers relapse risk, most clearly with three or more past episodes"],
            ["MBSR for stress, chronic pain", "Moderate: helps stress, anxiety and coping with pain"],
            ["Yoga for depression and anxiety", "Promising, as an add-on to usual care; many small trials"],
            ["Yoga in schizophrenia (add-on)", "Some Indian trials show gains in negative symptoms and function"],
            ["Body changes", "Lower cortisol and higher heart rate variability in some studies"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Mindfulness", means: "Kabat-Zinn: paying attention on purpose, in the present, without judging" },
      { term: "Decentring", means: "Seeing thoughts as passing events, not facts: a key change in MBCT" },
      { term: "Focused attention", means: "Holding attention on one object, such as the breath" },
      { term: "Open monitoring", means: "Noticing whatever arises without holding onto it, as in vipassana" },
      { term: "Body scan", means: "Moving attention slowly through the body, a core MBSR practice" },
      { term: "Sudarshan Kriya", means: "A rhythmic breathing practice studied in India for depression and anxiety" },
    ],
    inTheClinic: [
      "Offer mindfulness for relapse prevention after depression, when the person is well, not in a severe episode",
      "Slow breathing (about six breaths a minute) is a simple, safe tool for anxiety",
      "Intense retreats can unsettle people with psychosis or recent trauma; screen first",
      "NIMHANS has run yoga programmes for patients; yoga is offered alongside, not instead of, treatment",
    ],
    limits: [
      "Many trials are small, short and lack good control groups; blinding is hard",
      "Commercial mindfulness often drops the ethical side of the original practice",
    ],
    more: [
      confusions([
        "Ashtanga in Patanjali means the eight limbs; it is also the name of a modern posture style",
        "MBSR is Kabat-Zinn's stress programme; MBCT adds cognitive therapy for depression relapse",
        "Dharana is concentrating; dhyana is when the concentration flows without effort",
        "Mindfulness is not emptying the mind; it is noticing what is there",
      ]),
    ],
    example: {
      title: "A teacher with three past depressions",
      lines: [
        "Mrs Nair, 38, in Kochi, has recovered from her third episode of depression",
        "She fears the next one: low moods spiral into 'I am failing again'",
        "She joins an eight week MBCT group with daily home practice",
        "She learns to notice the first thoughts as 'just thoughts' and to breathe with them",
        "Her psychiatrist continues her medicine; MBCT is added to lower relapse risk",
      ],
    },
    links: { moduleId: "foundations", related: ["theory-indian-thought", "theory-attention", "theory-hormones-stress"] },
    source: SRC,
    keywords: ["Patanjali", "yama", "niyama", "asana", "pranayama", "pratyahara", "dharana", "dhyana", "samadhi", "vipassana", "Goenka", "Kabat-Zinn", "MBSR", "MBCT", "Teasdale", "breathing", "NIMHANS", "Sudarshan Kriya"],
  },
  {
    id: "theory-psychology-india",
    type: "theory",
    title: "Psychology in India: history and indigenisation",
    aka: ["Psychology in India", "N. N. Sengupta", "Girindrasekhar Bose", "Indian Psychoanalytical Society", "Indigenisation", "Durganand Sinha", "J. B. P. Sinha", "Udai Pareek", "Sudhir Kakar", "Ashis Nandy", "Indian Psychology Manifesto", "NIMHANS", "Central Institute of Psychiatry"],
    topic: "theory",
    oneLine: "Modern academic psychology began in India in 1915, then moved from borrowing to building theory from Indian life and thought.",
    who: "N. N. Sengupta, Girindrasekhar Bose, Durganand Sinha, J. B. P. Sinha, Udai Pareek, Sudhir Kakar, Ashis Nandy, K. R. Rao",
    coreIdea: "Psychology in India is moving from copying Western findings to studying Indian minds in their own setting.",
    tables: [
      {
        title: "Landmarks",
        table: {
          head: ["When", "Event"],
          rows: [
            ["1915", "First psychology department at the University of Calcutta, with N. N. Sengupta"],
            ["1922", "Girindrasekhar Bose founds the Indian Psychoanalytical Society; he wrote to Freud"],
            ["1918 onwards", "Central Institute of Psychiatry, Ranchi, began as the Ranchi European Lunatic Asylum, later the European Mental Hospital"],
            ["1954", "All India Institute of Mental Health, Bangalore, later NIMHANS (1974)"],
            ["1950s to 1960s", "Departments spread; much research copied Western designs"],
            ["1970s to 1980s", "Calls for indigenisation and problem focused research"],
            ["2002", "The Indian Psychology Manifesto, Pondicherry"],
          ],
        },
      },
      {
        title: "Indian thinkers and their ideas",
        table: {
          head: ["Thinker", "Contribution"],
          rows: [
            ["Girindrasekhar Bose", "Theory of opposite wishes, a revision of Freud's ideas"],
            ["Durganand Sinha", "Indigenisation from without and within; psychology for development"],
            ["J. B. P. Sinha", "Nurturant task leader; Indian work culture"],
            ["Udai Pareek", "Organisational roles and role stress; human resource development"],
            ["Sudhir Kakar", "Psychoanalysis of Indian childhood, family and healing"],
            ["Ashis Nandy", "Culture, colonialism and the self"],
            ["Namita Pande and R. K. Naidu", "Studies of anasakti (non-attachment) and health"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Indigenisation from without", means: "Adapting Western tools and theories to Indian settings" },
      { term: "Indigenisation from within", means: "Building theory from Indian concepts and traditions" },
      { term: "Social deprivation research", means: "A major Indian area: effects of poverty on child development" },
      { term: "Cultural concepts of distress", means: "Local idioms such as dhat, possession or 'sinking heart'" },
      { term: "Rehabilitation Council of India", means: "The body that registers clinical psychologists in India" },
    ],
    inTheClinic: [
      "Check that a test has Indian norms and a version in the client's language before using it",
      "Family is often part of decisions; include them while protecting the client's voice",
      "Ask about traditional healers and faith practices; many clients use both systems",
      "The Mental Healthcare Act 2017 sets rights and duties for practice in India",
    ],
    limits: [
      "India is not one culture; findings from one region or class may not fit others",
      "Indigenous concepts need careful measurement before strong claims are made",
    ],
    more: [
      confusions([
        "Sengupta set up the Calcutta department; Bose founded the psychoanalytic society",
        "Durganand Sinha wrote on indigenisation; J. B. P. Sinha on leadership. They are different people",
        "Indian psychology means psychology drawn from Indian thought, not only psychology done in India",
        "Kakar is a psychoanalyst and writer; Nandy is a political psychologist and social theorist",
      ]),
    ],
    example: {
      title: "Adapting a Western scale for a village study",
      lines: [
        "A team in Odisha wants to measure wellbeing in tribal women",
        "A Western wellbeing scale asks about 'personal achievement' and 'independence'",
        "Focus groups show that wellbeing here means family harmony, health and festivals",
        "The team translates, back translates and adds items from the focus groups",
        "They test reliability and local norms before use: indigenisation from without and within",
      ],
    },
    links: { moduleId: "foundations", related: ["theory-indian-thought", "theory-schools", "assess-iq-india", "assess-law-mhca"] },
    source: SRC,
    keywords: ["Sengupta", "Calcutta", "Bose", "Kakar", "Nandy", "Sinha", "Pareek", "indigenisation", "NIMHANS", "Ranchi", "RCI", "Indian Psychology Manifesto", "Pondicherry", "deprivation", "Pande"],
  },
];
