import type { Assessment, Source } from "../types";

/** Careers: scope of practice in India, career counselling, and professional boundaries. Rules change; the notes say where. */
const SRC: Source = { basis: ["MHCA 2017", "Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };

export const APPLIED_CAREER: Assessment[] = [
  {
    id: "assess-scope-of-practice",
    type: "assessment",
    title: "Careers and scope of practice for psychologists in India",
    aka: ["Scope of practice", "Who can do what", "Clinical psychologist registration", "RCI registration", "CRR", "Psychology careers India", "Counselling psychologist", "NCAHP"],
    topic: "law",
    oneLine: "Titles, tasks and settings depend on your training and registration; stay within your competence and check rules, which vary and change.",
    measures: "What psychologists with different training may do, and where they work",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Who can do what, in general",
        table: {
          head: ["Task", "Who", "Note"],
          rows: [
            ["Use the title clinical psychologist", "RCI-recognised qualification and registration", "An MA alone does not give the title"],
            ["Counselling and guidance", "Trained psychologists and counsellors", "No single national licence yet; employers set rules"],
            ["Psychological testing for diagnosis", "Clinical psychologists, within training", "Some tests are sold only to qualified users"],
            ["Disability certificate", "The authorised medical board", "Psychologists' reports are part of the evidence"],
            ["Prescribe or change medicines", "Doctors only", "Psychologists raise concerns with the prescriber"],
            ["Expert evidence in court", "Anyone qualified on the point", "Speak only within your expertise"],
          ],
        },
      },
      {
        title: "Career paths",
        table: {
          head: ["Path", "Typical settings", "Usual requirement"],
          rows: [
            ["Clinical", "Hospitals, medical colleges, district teams", "RCI-recognised training and registration"],
            ["Rehabilitation", "Disability centres, special schools", "RCI registration"],
            ["Counselling and school", "Schools, colleges, NGOs, helplines", "Master's degree and supervised practice"],
            ["Organisational", "HR, assessment, consulting, coaching", "Master's degree; employer decides"],
            ["Forensic", "Prisons, forensic labs, courts, child care homes", "Varies by post"],
            ["Health and community", "Hospitals, NGOs, national programmes", "Varies by post"],
            ["Sports", "National camps, academies, clubs", "Varies; sports science training helps"],
            ["Research and teaching", "Universities, institutes", "Postgraduate and doctoral degrees"],
          ],
        },
      },
    ],
    sections: [
      { title: "Rules that are changing", points: ["The route to clinical psychology is moving from the M.Phil to newer RCI-approved programmes; check RCI's current list", "A 2021 law on allied and healthcare professions lists psychologists other than clinical; its councils are still being set up", "RCI registration is renewed with continuing education; check current requirements", "State and employer rules differ, so read each job notice"] },
    ],
    useWhen: ["Choosing a course or job, setting up practice, or deciding whether a task is within your role"],
    cautions: ["Never change a client's medicine; raise it with the doctor", "Work within competence: refer custody, forensic or neuropsychological work you are not trained for", "For online work, know where the client is and agree an emergency plan"],
    more: [
      { title: "Common confusion", points: ["Counselling psychologist and clinical psychologist are different titles with different rules", "A clinic or shop licence is not a professional registration", "Under the MHCA, a clinical psychologist with a recognised qualification counts as a mental health professional"] },
    ],
    example: {
      title: "A new board outside the door",
      lines: [
        "Neha, MA Psychology, Indore, wants a board saying 'Clinical Psychologist'.",
        "She checks: the title needs an RCI-recognised qualification and registration, which she does not have.",
        "Her board says 'Counselling Psychologist (MA Psychology)', and she arranges regular supervision.",
        "She refers clients with psychosis, severe risk or test needs to the district team.",
      ],
    },
    links: { moduleId: "ethics-law", related: ["assess-law-mhca", "assess-brain-injury-rehab", "assess-law-rpwd"] },
    source: SRC,
    keywords: ["scope of practice", "career", "rci", "registration", "crr", "clinical psychologist", "counselling psychologist", "ncahp", "allied health", "prescribing", "disability certificate", "online counselling", "competence"],
  },
  {
    id: "assess-career-counselling",
    type: "assessment",
    title: "Career counselling: theories, tools and steps",
    aka: ["Career guidance", "Holland codes", "RIASEC", "Super's life-span theory", "Parsons", "Social cognitive career theory", "Interest inventory", "Aptitude test", "Stream selection"],
    topic: "assessment",
    oneLine: "Match interests, abilities and values to real options, with the family in the room and the choice left to the student.",
    measures: "Interests, abilities, values and how well a person fits a course or job",
    measuresLabel: "Covers",
    whoFills: "mixed",
    tables: [
      {
        title: "Theories in one view",
        table: {
          head: ["Theory", "Who", "Idea"],
          rows: [
            ["Trait and factor", "Frank Parsons", "Know yourself, know the jobs, then reason about the match"],
            ["Six types (RIASEC)", "John Holland", "People and jobs fall into types; a good match brings satisfaction"],
            ["Life-span, life-space", "Donald Super", "Careers grow through stages and express the self-concept"],
            ["Social cognitive career theory", "Lent, Brown and Hackett", "Self-efficacy and expected outcomes shape interests and goals"],
            ["Happenstance learning", "John Krumboltz", "Chance events matter; stay curious and ready to act on them"],
          ],
        },
      },
      {
        title: "Holland's six types",
        table: {
          head: ["Type", "Likes", "Example work"],
          rows: [
            ["Realistic", "Hands-on work with tools, machines, plants, animals", "Mechanic, farmer, civil engineer"],
            ["Investigative", "Ideas, puzzles, science", "Researcher, doctor, data analyst"],
            ["Artistic", "Creating, free expression", "Designer, writer, musician"],
            ["Social", "Helping and teaching people", "Teacher, nurse, counsellor"],
            ["Enterprising", "Leading, persuading, selling", "Business owner, lawyer, sales"],
            ["Conventional", "Order, data, clear rules", "Accountant, bank officer, clerk"],
          ],
        },
      },
    ],
    sections: [
      { title: "Steps", steps: true, points: ["Ask what the student wants, and what the family expects", "Interest inventory and an aptitude test from a reliable publisher", "Talk about values: money, security, service, creativity, location", "List real options, with fees, length and entry routes", "Meet people in those jobs, or try a short course or internship", "Agree a first choice and a back-up, then review in six months"] },
      { title: "Super's stages", points: ["Growth (childhood): interests form", "Exploration (teens to mid 20s): trying and choosing", "Establishment: settling into work", "Maintenance: holding and updating", "Disengagement: slowing down, retirement"] },
    ],
    useWhen: ["Choosing a stream after class 10, a course after class 12, a job change, or a return to work"],
    cautions: ["Tests guide, they do not decide", "Money, location and family duties are real limits: plan with them", "Watch for gender stereotypes in advice and in the student's own beliefs", "Many commercial career tests have weak norms: check the manual"],
    more: [
      { title: "Common confusion", points: ["Interest is not ability: a student can love music and still need the skills", "Aptitude tests predict learning speed, not success alone", "A first career choice is not final; most people change direction"] },
    ],
    example: {
      title: "Aditi, class 10, Raipur",
      lines: [
        "Parents want science for medicine; Aditi enjoys debate and helping classmates",
        "Interest inventory: Social and Artistic highest; aptitude: strong verbal, average numerical",
        "Values: helping people, a steady income, staying near family",
        "Options listed: humanities with psychology, law, teaching; she meets a counsellor and a lawyer",
        "Family session: parents accept humanities after hearing about the routes; a review is set for class 11",
      ],
    },
    links: { moduleId: "applied", related: ["assess-scope-of-practice", "theory-motivation", "assess-iq-india"] },
    source: SRC,
    keywords: ["career counselling", "holland", "riasec", "super", "parsons", "social cognitive", "krumboltz", "interest inventory", "aptitude", "stream choice", "class 10"],
  },
  {
    id: "assess-boundaries",
    type: "assessment",
    title: "Professional boundaries in everyday practice",
    aka: ["Boundaries", "Dual relationships", "Gifts from clients", "Self-disclosure", "Social media and clients", "Boundary crossing", "Boundary violation", "Therapist self-care"],
    topic: "law",
    oneLine: "Keep the relationship for the client's good: small crossings can help if thought through; violations that serve the therapist never do.",
    measures: "Safe limits on roles, gifts, touch, contact and self-disclosure",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Crossing or violation",
        table: {
          head: ["Situation", "Usually", "Why"],
          rows: [
            ["A small box of sweets at Diwali", "Accept, share with staff, note it", "Refusing can hurt in Indian culture"],
            ["Expensive gifts or money", "Decline kindly", "Creates a debt and blurs the role"],
            ["A friend request on social media", "Decline; explain the policy in session", "Keeps the therapy space separate"],
            ["A relative or friend wants therapy with you", "Refer to a colleague", "Two roles at once harm both"],
            ["Brief self-disclosure to help the client", "Sometimes, short and for their benefit", "Ask: whose need does this meet?"],
            ["Romantic or sexual contact with a client", "Never", "Serious harm and an ethics breach"],
          ],
        },
      },
    ],
    sections: [
      { title: "Before you cross a line, ask", steps: true, points: ["Whose need does this meet, mine or the client's?", "Would I be happy to write it in the notes?", "Would I tell my supervisor about it?", "How might it look to the client's family or a colleague?", "Can it be undone if it goes wrong?"] },
      { title: "Small towns and online work", points: ["Meeting clients at the market or a wedding is common: agree in advance how to greet", "Do not search for clients online without a clear reason and their knowledge", "Use work numbers and work email, not personal WhatsApp, where possible"] },
    ],
    useWhen: ["Gifts, invitations, social media requests, clients who are known to you, and long or intense therapies"],
    cautions: ["Boundary drift is gradual: extra time, late calls, personal chats", "Take every doubt to supervision early", "Burnout raises boundary slips: protect rest and your own support"],
    more: [
      { title: "Common confusion", points: ["Boundaries are not coldness: warmth inside clear limits is the goal", "A crossing is not always wrong; a violation always is", "Ending therapy does not make a romantic relationship with a client acceptable"] },
    ],
    example: {
      title: "A wedding invitation",
      lines: [
        "Kavita, a counsellor in Bhopal, is invited by a client to her wedding after a year of therapy",
        "She thanks the client warmly and brings it to supervision",
        "Together they weigh: meaning to the client, other guests asking how they know each other",
        "She sends a written blessing and a small card, and does not attend",
        "In the next session they talk about the ending of therapy and what the invitation meant",
      ],
    },
    links: { moduleId: "ethics-law", related: ["assess-scope-of-practice", "assess-law-confidentiality", "assess-law-consent"] },
    source: SRC,
    keywords: ["boundaries", "dual relationship", "gifts", "self-disclosure", "social media", "supervision", "boundary crossing", "boundary violation", "burnout", "small town"],
  },
];
