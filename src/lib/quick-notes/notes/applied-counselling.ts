import type { Assessment, Source, Theory } from "../types";

/** Counselling psychology: the helping stages, supervision, and multicultural work in India. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };

export const APPLIED_COUNSELLING: (Theory | Assessment)[] = [
  {
    id: "theory-helping-stages",
    type: "theory",
    title: "Counselling stages and skills: Egan, Hill and Carkhuff",
    aka: ["Skilled helper", "Egan model", "Hill three stage model", "Carkhuff empathy levels", "Counselling process", "Stages of counselling"],
    topic: "therapy",
    oneLine: "Counselling moves from understanding the story, to choosing goals, to acting on them, with empathy carrying every step.",
    who: "Gerard Egan, Clara Hill, Robert Carkhuff",
    coreIdea: "Skills are matched to the stage: listen and reflect early, challenge and set goals in the middle, plan and act at the end.",
    tables: [
      {
        title: "Two stage models side by side",
        table: {
          head: ["Egan: skilled helper", "Hill: helping skills", "Main skills used"],
          rows: [
            ["Current picture: tell the story, find blind spots", "Exploration", "Attending, open questions, reflection of feeling, summaries"],
            ["Preferred picture: what do I want instead", "Insight", "Challenge, immediacy, interpretation, self-disclosure used sparingly"],
            ["Way forward: strategies and a plan", "Action", "Goal setting, problem solving, information, homework"],
          ],
        },
      },
      {
        title: "Carkhuff's levels of empathy",
        table: {
          head: ["Level", "What the reply does"],
          rows: [
            ["1", "Ignores or contradicts what the client said"],
            ["2", "Catches the topic but drops the feeling"],
            ["3", "Gives back the same feeling and meaning: interchangeable"],
            ["4", "Adds a little the client implied but did not say"],
            ["5", "Adds much more, deep and accurate, building on trust"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Attending", means: "Showing you are with the client: posture, eye contact suited to the culture, calm voice" },
      { term: "Leverage", means: "Egan's idea of choosing the problem that will make the most difference if worked on" },
      { term: "Challenge", means: "Inviting the client to see a blind spot or a mismatch, said with care, never as an attack" },
      { term: "Immediacy", means: "Talking about what is happening between you and the client right now" },
      { term: "Termination", means: "A planned ending: review gains, plan for setbacks, keep the door open" },
    ],
    inTheClinic: [
      "Stay longer in the story stage with clients who feel unheard, such as many students sent by parents",
      "A level 3 reply is the everyday target; level 4 and 5 come once trust is built",
      "Advice early in the first session usually lands below level 3, however kind it is",
    ],
    limits: ["The stages overlap in real sessions; clients loop back", "Western stage models need adapting for clients who expect guidance from an expert"],
    more: [
      { title: "Common confusion", points: ["Empathy is not sympathy: sympathy says 'poor you', empathy says 'you feel trapped'", "Reflection is not repetition: parroting the words is level 2 at best", "Advanced empathy is not interpretation of the past; it names what the client hinted at now"] },
      { title: "Check yourself", points: ["Did my reply name a feeling?", "Did it add something the client never said? If so, is trust ready for it?", "Am I in the stage the client is in, or the stage I want?"] },
    ],
    example: {
      title: "A student sent by her father",
      lines: [
        "Neha, 18, Jaipur, says 'Papa thinks I am lazy. I just can't focus on my medical entrance topics any more.'",
        "Level 2 reply: 'So your father thinks you are lazy.' Topic caught, feeling missed.",
        "Level 3 reply: 'You feel judged, and stuck, because the focus just isn't coming.'",
        "Two sessions later, after trust: 'I wonder if part of you never wanted this path.' This adds, so it is level 4.",
      ],
    },
    links: { moduleId: "therapies", related: ["therapy-supportive", "theory-supervision-models", "assess-multicultural-india"] },
    source: SRC,
    keywords: ["egan", "skilled helper", "current picture", "preferred picture", "way forward", "hill", "carkhuff", "empathy levels", "interchangeable", "attending", "termination"],
  },
  {
    id: "theory-supervision-models",
    type: "theory",
    title: "Clinical supervision: roles, functions and stages",
    aka: ["Supervision", "Bernard discrimination model", "Proctor model", "Integrated developmental model", "IDM", "Parallel process", "Seven-eyed model"],
    topic: "therapy",
    oneLine: "Supervision protects clients and grows the trainee: teach, support and check standards, matched to the trainee's stage.",
    who: "Janine Bernard, Brigid Proctor, Cal Stoltenberg, Peter Hawkins and Robin Shohet",
    coreIdea: "A good supervisor shifts role and focus to fit what this trainee needs with this client today.",
    tables: [
      {
        title: "Three models in one view",
        table: {
          head: ["Model", "What it names", "Parts"],
          rows: [
            ["Bernard: discrimination", "Supervisor roles and foci", "Teacher, counsellor, consultant; intervention, conceptualisation, personalisation"],
            ["Proctor", "Functions of supervision", "Normative (standards), formative (skills), restorative (wellbeing)"],
            ["Stoltenberg: developmental", "Trainee levels", "Level 1 anxious and rule bound, level 2 swings in confidence, level 3 steady and autonomous"],
            ["Hawkins and Shohet", "Where to look", "Seven eyes: client, interventions, relationship, therapist, parallel process, supervisor, wider context"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Parallel process", means: "The client and counsellor's pattern replays between counsellor and supervisor" },
      { term: "Gatekeeping", means: "The supervisor's duty to stop an unsafe trainee from practising alone" },
      { term: "Live supervision", means: "The supervisor watches the session, through a screen or as co-therapist, and guides in real time" },
      { term: "Supervision contract", means: "Agreed frequency, goals, record keeping, evaluation and what happens in a crisis" },
    ],
    inTheClinic: [
      "Trainees in India work under a qualified supervisor; the supervisor shares responsibility for the client",
      "Bring raw data: session notes, audio with consent, or a verbatim, not only a summary",
      "Any risk disclosure goes to the supervisor the same day, not at the next weekly meeting",
    ],
    limits: ["Models describe supervision but rarely show which style gives better client outcomes", "Power is unequal; trainees hide mistakes if supervision feels like grading only"],
    more: [
      { title: "Common confusion", points: ["Supervision is not therapy for the trainee: feelings are explored only as they affect the work", "Restorative work is still supervision, not a break from it", "A level 1 trainee needs structure; giving only open questions leaves them lost"] },
      { title: "Bring to supervision", steps: true, points: ["The client in two lines: who, why now, goals", "What you did and what happened", "What you felt, and what puzzled you", "One clear question for the supervisor"] },
    ],
    example: {
      title: "A helpless trainee, a helpless supervisor",
      lines: [
        "A trainee in Kochi says 'nothing works with her, you tell me what to do' about a hopeless client.",
        "The supervisor notices she too feels helpless and wants to rescue.",
        "She names it gently: 'I wonder if we are both feeling what your client feels.'",
        "The trainee sees the client's hopelessness as data, and plans small, shared goals instead of rescue.",
      ],
    },
    links: { moduleId: "therapies", related: ["theory-helping-stages", "assess-session-notes"] },
    source: SRC,
    keywords: ["supervision", "bernard", "discrimination model", "proctor", "normative", "formative", "restorative", "stoltenberg", "developmental model", "parallel process", "seven eyed", "gatekeeping"],
  },
  {
    id: "assess-multicultural-india",
    type: "assessment",
    title: "Multicultural counselling in India",
    aka: ["Multicultural counselling", "Cultural competence", "Cultural humility", "Broaching", "ADDRESSING", "Counselling across caste and religion"],
    topic: "therapy",
    oneLine: "Know your own lens, learn the client's world, and adapt your skills: caste, religion, gender, class, language and family all shape distress.",
    measures: "How identity and culture shape the problem, the help sought and the counselling relationship",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Three competencies, Indian examples",
        table: {
          head: ["Competency", "What it means", "Indian example"],
          rows: [
            ["Awareness", "Know your own values and biases", "An urban counsellor notices she assumes a love marriage is always the healthier choice"],
            ["Knowledge", "Learn the client's world", "How caste insults, dowry pressure or migration for work shape stress"],
            ["Skills", "Adapt methods to fit", "Use the client's language, involve family by consent, accept somatic words for distress"],
          ],
        },
      },
    ],
    sections: [
      { title: "Identity areas to keep in mind", points: ["Caste and tribe, including experiences of exclusion", "Religion and faith practices, including faith healing", "Gender, sexuality and gender identity", "Class, debt, rural or urban background, first generation in college", "Language, disability and age", "Family structure: joint, nuclear, migrant, single parent"] },
      { title: "Broaching, in practice", steps: true, points: ["Notice a cue: a remark about caste, religion, gender or class", "Name it gently and ask what it means for them", "Leave them in control of how far to go", "Return to it later if they close it now"] },
    ],
    useWhen: ["Every client: culture is part of every case, not only of clients who look different from you"],
    cautions: ["Do not assume from a surname or dress; ask", "Respect family involvement but keep an adult's consent and confidentiality", "Faith healing can sit beside therapy; challenge it only if it causes harm or delays urgent care"],
    more: [
      { title: "Common confusion", points: ["Cultural humility is not knowing everything about a culture; it is staying curious and correctable", "Matching counsellor and client by background helps less than skill and humility do", "Collectivism does not mean the individual's wishes do not count"] },
      { title: "How it shows up in practice", points: ["Distress said as 'tension', 'weakness' or body aches more than as 'depression'", "Decisions about therapy made with parents or a spouse", "Shame about seeing a counsellor, so first sessions may be described as 'just talking'"] },
    ],
    example: {
      title: "A caste remark set aside",
      lines: [
        "Ravi, 20, from Bihar, says hostel mates call him by a caste name, then 'it doesn't matter, let's talk marks'.",
        "The counsellor says: 'You mentioned what they call you. Can we take a minute on how that feels?'",
        "Ravi says he skips meals in the mess to avoid them; his marks fell after that began.",
        "Plan: coping and safety now, his options including the college's anti-discrimination cell, and his choice on reporting.",
      ],
    },
    links: { moduleId: "applied", related: ["assess-culture-cfi", "assess-culture-somatic-idioms", "theory-helping-stages"] },
    source: SRC,
    keywords: ["multicultural", "cultural competence", "cultural humility", "broaching", "caste", "religion", "addressing", "collectivism", "family involvement"],
  },
];
