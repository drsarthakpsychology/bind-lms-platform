import type { Assessment, Source, Theory } from "../types";

/** Child, school and educational psychology: learning, motivation, classroom behaviour, inclusion and school mental health. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };
const L = { moduleId: "child" } as const;

export const APPLIED_SCHOOL: (Theory | Assessment)[] = [
  {
    id: "theory-learning-in-school",
    type: "theory",
    title: "Learning and motivation in the classroom",
    aka: ["Educational psychology", "Zone of proximal development", "Scaffolding", "Bloom's taxonomy", "Attribution theory", "Growth mindset", "Overjustification effect", "Mastery goals"],
    topic: "child",
    oneLine: "Children learn best just above what they can do alone, when they see success as something they can change, and when interest is not bought.",
    who: "Lev Vygotsky, Jerome Bruner, Benjamin Bloom, Bernard Weiner, Carol Dweck, Edward Deci and Richard Ryan",
    coreIdea: "How a lesson is pitched and how success is explained shape learning as much as the content does.",
    tables: [
      {
        title: "Ideas a teacher can use tomorrow",
        table: {
          head: ["Idea", "What it says", "In the classroom"],
          rows: [
            ["Zone of proximal development", "The gap between what a child does alone and with help", "Teach in that gap; fade help as skill grows"],
            ["Spiral curriculum", "Return to ideas at rising depth", "Fractions in Class 3, again in Class 5 and 7"],
            ["Bloom, revised", "Remember, understand, apply, analyse, evaluate, create", "Ask some questions at the top levels, not only recall"],
            ["Retrieval and spacing", "Recalling over spaced gaps beats rereading", "Short low-stakes quizzes across weeks"],
            ["Attribution", "Locus, stability and control of the cause", "Link results to strategy and practice, not to 'brains'"],
            ["Self-determination", "Autonomy, competence and relatedness drive interest", "Real choices, tasks just hard enough, warm teachers"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Scaffolding", means: "Temporary support matched to need: modelling, hints, prompts, then fading" },
      { term: "Learned helplessness", means: "After repeated failure seen as uncontrollable, the child stops trying" },
      { term: "Mastery goal", means: "Aim to learn and improve; a performance goal is to look better than others" },
      { term: "Overjustification", means: "Rewarding an enjoyed activity can lower interest once rewards stop" },
    ],
    inTheClinic: [
      "A child who says 'I am stupid at maths' needs attribution retraining and a check for a learning disability",
      "Praise effort and strategy: 'You tried a new method and it worked'",
      "Rewards help to start a dull task; avoid them for tasks the child already loves",
    ],
    limits: ["Mindset programmes show small average effects; they help most for struggling students", "Large classes and exam pressure limit what one teacher can change"],
    more: [
      { title: "Common confusion", points: ["Scaffolding is not doing it for the child; the support must fade", "Effort praise is not 'well done for trying' after failure with no strategy", "Bloom's levels are not a strict ladder; they overlap in real tasks"] },
      { title: "How it shows up in Indian schools", points: ["Rote recall dominates tests, so higher levels get little practice", "Comparisons with siblings and cousins push performance goals", "Tuition after school can crowd out sleep and play"] },
    ],
    example: {
      title: "A boy who stopped trying in maths",
      lines: [
        "Rohan, 13, Nagpur: 'I am just stupid at maths, no point trying.'",
        "Attribution: internal, stable, uncontrollable. He has learned helplessness.",
        "Screen first for a maths learning disability; it is negative.",
        "The teacher sets short tasks he can win, names the strategy each time, and tracks his own progress, not his rank.",
      ],
    },
    links: { ...L, related: ["theory-learning", "assess-classroom-behaviour", "assess-inclusive-school"] },
    source: SRC,
    keywords: ["vygotsky", "zpd", "scaffolding", "bruner", "spiral curriculum", "bloom", "taxonomy", "attribution", "weiner", "mindset", "dweck", "self determination", "overjustification", "mastery goals", "educational psychology"],
  },
  {
    id: "assess-classroom-behaviour",
    type: "assessment",
    title: "Classroom behaviour: finding the function and managing the room",
    aka: ["Classroom management", "Functional behaviour assessment", "FBA", "ABC chart", "Kounin", "Withitness", "PBIS", "Positive behaviour support", "Token economy"],
    topic: "child",
    oneLine: "Ask what the behaviour gets the child; then teach a better way to get it, and set up the room so problems start less often.",
    measures: "Why a child's behaviour keeps happening, and how a teacher can prevent and respond to it",
    measuresLabel: "Covers",
    tables: [
      {
        title: "The four functions",
        table: {
          head: ["Function", "Looks like", "Better plan"],
          rows: [
            ["Attention", "Clowning, calling out, then the class laughs or the teacher scolds", "Attention for good behaviour; brief, calm responses to the problem"],
            ["Escape", "Tears the worksheet, then is sent out", "Smaller steps, help, earned breaks; stop removing the task"],
            ["Tangible", "Grabs the toy or the phone, and keeps it", "Teach asking and waiting; access follows asking"],
            ["Sensory", "Rocking, humming, tapping, wherever he is", "Give a safer way to meet the need; check for autism or ADHD"],
          ],
        },
      },
      {
        title: "Kounin's skills for the whole room",
        table: {
          head: ["Skill", "What it means"],
          rows: [
            ["Withitness", "Showing you know what is happening everywhere in the room"],
            ["Overlapping", "Handling two things at once without stopping the lesson"],
            ["Momentum and smoothness", "Keeping the lesson moving without long gaps or jumps"],
            ["Group alerting", "Keeping all students ready to be called on"],
          ],
        },
      },
    ],
    sections: [
      { title: "Doing a functional behaviour assessment", steps: true, points: ["Define the behaviour in words anyone could see and count", "Record antecedent, behaviour and consequence (an ABC chart) for a week", "Guess the function from the pattern", "Plan: change the trigger, teach a replacement, change the payoff", "Check the data again after two weeks"] },
      { title: "Three tiers of support", points: ["Tier 1, all students: clear rules, routines, praise", "Tier 2, some: small groups, check-in and check-out with a mentor", "Tier 3, few: an individual plan from an FBA, with the family"] },
    ],
    useWhen: ["A child's behaviour disrupts learning, or a whole class is hard to manage"],
    cautions: ["Rule out a learning problem, hearing or vision loss, bullying or abuse behind the behaviour", "Corporal punishment is banned in Indian schools and harms children", "Never shame a child in front of the class"],
    more: [
      { title: "Common confusion", points: ["Sending a child out is a punishment only if he wanted to stay; for escape it rewards him", "Negative reinforcement is not punishment; it increases behaviour by removing something", "Token systems need fading, or behaviour stops when tokens stop"] },
    ],
    example: {
      title: "The worksheet tearer",
      lines: [
        "Kabir, 9, Mumbai, tears his worksheet and shouts when written maths starts; he is sent outside each time.",
        "ABC chart for a week: always before written maths, always ends with leaving the room. Function: escape.",
        "Plan: three sums at a time, a help card, a two-minute break he earns, no more sending out.",
        "A maths learning disability screen is ordered too. Outbursts fall from daily to once a week.",
      ],
    },
    links: { ...L, related: ["therapy-parent-training", "assess-learning-disorder", "theory-learning-in-school"] },
    source: SRC,
    keywords: ["classroom management", "fba", "functional behaviour assessment", "abc chart", "escape", "attention", "kounin", "withitness", "pbis", "token economy", "corporal punishment"],
  },
  {
    id: "assess-inclusive-school",
    type: "assessment",
    title: "Inclusive education and school mental health in India",
    aka: ["Inclusive education", "RPwD in schools", "Exam accommodations", "School counsellor", "School mental health", "IEP", "Resource room"],
    topic: "child",
    oneLine: "Children with and without disabilities learn together and the school adapts; mental health runs in tiers, and risk is acted on today.",
    measures: "What schools must and can do for children with disabilities and for mental health",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Disabilities in school: what the law lists",
        table: {
          head: ["Condition", "Listed under RPwD 2016?", "Notes"],
          rows: [
            ["Specific learning disability", "Yes", "Dyslexia, dysgraphia, dyscalculia and others"],
            ["Autism spectrum disorder", "Yes", "Assessed for certificates with an Indian autism scale"],
            ["Intellectual disability", "Yes", "IQ with adaptive functioning"],
            ["Mental illness", "Yes", "Disability is assessed, not the diagnosis alone"],
            ["ADHD", "No", "Not a listed disability; school support can still be given"],
          ],
        },
      },
    ],
    sections: [
      { title: "Inclusion in practice", points: ["Admission without discrimination, and reasonable accommodation", "An individual education plan with goals the class teacher can use", "A resource room or special educator, registered with the RCI", "Exam help after certification: extra time, a reader or scribe, as the board allows", "Free education for children with benchmark disability, from 6 to 18 years"] },
      { title: "School mental health in tiers", points: ["All students: life skills, anti-bullying rules, a named adult to talk to", "Some students: small groups for exam stress, grief or anger", "Few students: counselling, referral to a child psychiatrist or clinical psychologist", "Teachers trained as gatekeepers who notice and refer"] },
    ],
    useWhen: ["Parents ask about a certificate, accommodations or school support; a child shows distress or risk"],
    cautions: ["A note or talk about wanting to die is acted on the same day: stay with the child, inform the counsellor and parents", "If there is a plan or means, get urgent medical help now", "Sexual abuse disclosures are reported to the police or SJPU without delay, under POCSO", "Do not label a child in front of classmates"],
    more: [
      { title: "Common confusion", points: ["Integration admits the child; inclusion changes the teaching and the building to fit", "A psychologist's report supports a certificate; the authorised board issues it", "A slow learner without a specific disability is not covered as SLD"] },
      { title: "Indian settings", points: ["Board results season brings a rise in distress; plan support before, not after", "Many schools share one counsellor across hundreds of students: train teachers too", "Rural schools may have no special educator; block resource persons can help"] },
    ],
    example: {
      title: "Dyslexia in Class 7",
      lines: [
        "Meghna, 12, Pune, reads slowly and spells poorly despite good spoken answers.",
        "Assessment shows a specific learning disability in reading; ADHD screen is negative.",
        "The family applies for a certificate through the authorised board.",
        "The school plans a reader for tests, extra time, audio books and weekly sessions with the special educator.",
      ],
    },
    links: { ...L, related: ["assess-law-rpwd", "assess-learning-disorder", "assess-law-pocso", "assess-crisis-suicidal"] },
    source: SRC,
    keywords: ["inclusive education", "rpwd", "sld", "dyslexia", "adhd not listed", "accommodations", "extra time", "scribe", "iep", "special educator", "school counsellor", "school mental health", "gatekeeper"],
  },
];
