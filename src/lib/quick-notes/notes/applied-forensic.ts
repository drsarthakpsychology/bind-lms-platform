import type { Assessment, Source, Theory } from "../types";

/**
 * Forensic psychology for the Indian setting. The criminal laws were renamed
 * in 2024 (Bharatiya Nyaya Sanhita, Bharatiya Nagarik Suraksha Sanhita,
 * Bharatiya Sakshya Adhiniyam); new section numbers are left out on purpose.
 */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };
const L = { moduleId: "applied" } as const;

export const APPLIED_FORENSIC: (Theory | Assessment)[] = [
  {
    id: "assess-forensic-responsibility",
    type: "assessment",
    title: "Criminal responsibility and fitness to stand trial",
    aka: ["Insanity defence", "Unsoundness of mind", "Legal insanity", "M'Naghten rules", "Fitness to stand trial", "Competence to stand trial", "Section 84"],
    topic: "law",
    oneLine: "Two separate questions: could the person know the act or its wrongness then, and can they follow the trial and defend themselves now?",
    measures: "Mental state at the time of an offence, and the ability to take part in a trial",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Two questions, side by side",
        table: {
          head: ["", "Criminal responsibility", "Fitness to stand trial"],
          rows: [
            ["Time", "The moment of the act", "Now, during the case"],
            ["Test", "Unable to know the nature of the act, or that it was wrong or against the law", "Cannot understand the charge and proceedings or make a defence"],
            ["Basis", "M'Naghten rules: knowledge only", "Unsound mind or intellectual disability"],
            ["If met", "The act is not an offence; care and custody are decided by the court", "Trial is put off; treatment, then review"],
          ],
        },
      },
    ],
    sections: [
      { title: "Points of Indian law", points: ["The unsoundness of mind exception was section 84 of the old IPC; the 2023 Sanhita keeps the same test", "The accused must show unsoundness of mind on a balance of probabilities", "Courts look at conduct before, during and after the act: planning, hiding, fleeing", "There is no irresistible impulse defence; voluntary intoxication is not a defence either", "Fitness procedures are in the criminal procedure law, now the 2023 Nagarik Suraksha Sanhita"] },
      { title: "A fitness interview covers", points: ["What he is charged with, in his words", "Who the judge, the lawyers and the witnesses are", "What a plea of guilty means", "Whether he can tell his lawyer his side and follow evidence"] },
    ],
    useWhen: ["A court or prison asks for a mental state report, or a patient with mental illness is charged with an offence"],
    cautions: ["Diagnosis is not the test: many people with schizophrenia know what they are doing", "Stay within your role: describe and explain, the court decides", "Keep the person's rights and dignity; they are a patient as well as an accused"],
    more: [
      { title: "Common confusion", points: ["Legal insanity is a court's finding, not a medical diagnosis", "Fit now does not mean responsible then, and unfit now does not mean not responsible then", "Intellectual disability can make a person unfit even with no mental illness"] },
    ],
    example: {
      title: "Smiling and saying yes",
      lines: [
        "Sanjay, 26, Patna, moderate intellectual disability, charged with theft, says 'yes' to every question in court.",
        "Interview: he cannot say what theft is, who the judge is, or what his lawyer does.",
        "Report: unable to follow proceedings or help his defence, with the reasons and the tests used.",
        "The court puts off the trial; the plan covers training to build understanding and a later review.",
      ],
    },
    links: { ...L, related: ["assess-violence-risk", "assess-report-writing", "assess-law-mhca"] },
    source: SRC,
    keywords: ["insanity", "unsoundness of mind", "section 84", "ipc", "bns", "mnaghten", "fitness to stand trial", "competence", "bnss", "legal insanity", "mental state report"],
  },
  {
    id: "assess-violence-risk",
    type: "assessment",
    title: "Violence risk assessment: actuarial and structured judgement",
    aka: ["Risk assessment", "HCR-20", "Structured professional judgement", "Actuarial risk", "VRAG", "Static-99", "Dangerousness"],
    topic: "law",
    oneLine: "Use a structured tool, weigh fixed and changeable factors, write scenarios, and plan to lower the risk; never promise certainty.",
    measures: "The likelihood, nature and triggers of future violence, and how to manage them",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Three approaches",
        table: {
          head: ["Approach", "How it works", "Strength and weakness"],
          rows: [
            ["Unstructured judgement", "The clinician's view, no set items", "Flexible, but least reliable and open to bias"],
            ["Actuarial", "Fixed items scored into a statistical estimate", "Consistent, but mostly fixed past factors; little guide to treatment"],
            ["Structured professional judgement", "Set items guide the clinician, who then judges and plans", "Links risk to a plan; needs training"],
          ],
        },
      },
      {
        title: "HCR-20, version 3",
        table: {
          head: ["Part", "Items", "Examples"],
          rows: [
            ["Historical", "10", "Past violence, substance use, major mental illness, early trauma"],
            ["Clinical", "5", "Insight, violent ideas, current symptoms, instability, response to treatment"],
            ["Risk management", "5", "Plans, living situation, support, likely treatment response, stress"],
          ],
        },
      },
    ],
    useWhen: ["Before discharge from a forensic or locked ward, parole or court reports, threats in a clinic"],
    cautions: ["Risk is for a situation and a time, not a fixed label", "Tools built abroad may not fit Indian samples; say so in the report", "A raised risk needs a plan shared with the team the same day"],
    more: [
      { title: "Common confusion", points: ["Most people with mental illness are not violent; substance use raises risk more than diagnosis alone", "Low risk does not mean no risk", "A score alone is not an assessment; scenarios and a plan are"] },
      { title: "Writing it up", steps: true, points: ["Sources used: records, interviews, informants", "Factors present and how relevant they are now", "Likely scenarios: who, when, what triggers", "Management: treatment, supervision, warning signs, who to call"] },
    ],
    example: {
      title: "Discharge from a forensic ward",
      lines: [
        "A man of 38 in Bengaluru, two past assaults while drinking, schizophrenia now stable on treatment.",
        "Historical items high; clinical items now low; risk management depends on where he will live.",
        "Scenario: relapse into drinking after a family fight, stopping treatment, then a fight at the toddy shop.",
        "Plan: de-addiction follow-up, family sessions, a monthly review, and named warning signs for his brother to call in.",
      ],
    },
    links: { ...L, related: ["assess-forensic-responsibility", "assess-crisis-aggression"] },
    source: SRC,
    keywords: ["violence risk", "hcr-20", "structured professional judgement", "actuarial", "vrag", "static-99", "dangerousness", "risk scenarios"],
  },
  {
    id: "theory-eyewitness-memory",
    type: "theory",
    title: "Eyewitness memory and fair interviewing",
    aka: ["Eyewitness testimony", "Misinformation effect", "Loftus and Palmer", "Weapon focus", "Identification parade", "Line-up", "Cognitive interview", "Test identification parade"],
    topic: "law",
    oneLine: "Memory is rebuilt each time it is recalled, so wording, stress and procedure can change what a witness reports.",
    who: "Elizabeth Loftus; Gary Wells; Ronald Fisher and Edward Geiselman",
    when: "1970s on",
    coreIdea: "Good procedure protects memory: open questions, no hints, fair parades and confidence recorded at once.",
    tables: [
      {
        title: "What distorts, and what protects",
        table: {
          head: ["Distorts", "Protects"],
          rows: [
            ["Leading words: 'smashed' rather than 'hit'", "Open questions: 'tell me what happened'"],
            ["Seeing the suspect's photo before the parade", "No photos shown before the parade"],
            ["Fillers who look nothing like the description", "Fillers who match the description"],
            ["Hinting the culprit is there", "Saying the culprit may or may not be present"],
            ["Feedback like 'good, that is our man'", "Record confidence in the witness's own words, at once"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Misinformation effect", means: "Information after the event changes the memory of it" },
      { term: "Weapon focus", means: "Attention goes to a weapon, so the face is remembered less" },
      { term: "Own-race bias", means: "People recognise faces of their own group better than others" },
      { term: "Cognitive interview", means: "Report everything, reinstate context, change the order, change the viewpoint" },
    ],
    inTheClinic: [
      "Child witnesses are suggestible: use open questions and avoid repeated interviews",
      "In India, a magistrate usually conducts the test identification parade",
      "High stress narrows attention; confident witnesses can still be wrong",
    ],
    limits: ["Lab studies use low-stakes events; real crimes differ", "Initial confidence under fair conditions is more useful than once thought"],
    more: [
      { title: "Common confusion", points: ["Confidence at trial means little; confidence at the first fair identification means more", "Flashbulb memories feel vivid but are often wrong in detail", "A cognitive interview gets more correct detail without many more errors; it is not hypnosis"] },
    ],
    example: {
      title: "Smashed or hit",
      lines: [
        "After a crash in Lucknow, two witnesses are asked about the cars that 'smashed' or 'hit' each other.",
        "The 'smashed' witness gives a higher speed and a week later recalls broken glass that was never there.",
        "The investigator is taught to ask 'what did you see?' and to note answers word for word.",
        "Later interviews use the four cognitive interview instructions, with no leading words.",
      ],
    },
    links: { ...L, related: ["assess-forensic-responsibility", "assess-law-pocso"] },
    source: SRC,
    keywords: ["eyewitness", "loftus", "palmer", "misinformation", "leading question", "weapon focus", "own race bias", "identification parade", "line up", "cognitive interview", "tip"],
  },
  {
    id: "assess-juvenile-justice",
    type: "assessment",
    title: "Juvenile Justice Act 2015: children in conflict with law and in need of care",
    aka: ["Juvenile Justice Act", "JJ Act", "Juvenile Justice Board", "JJB", "Child Welfare Committee", "CWC", "Child in conflict with law", "Preliminary assessment"],
    topic: "law",
    oneLine: "A child is anyone under 18; accused children go to the Board, children needing care go to the Committee, and reform comes first.",
    measures: "How the law treats children who are accused of offences or need care and protection",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Two routes",
        table: {
          head: ["", "Child in conflict with law", "Child in need of care and protection"],
          rows: [
            ["Who", "A child accused or found to have committed an offence", "Abandoned, abused, begging, working, at risk, without care"],
            ["Body", "Juvenile Justice Board: a magistrate and two social workers", "Child Welfare Committee"],
            ["Aim", "Reform and rehabilitation, not punishment", "Safety, care, family or foster placement, adoption"],
          ],
        },
      },
    ],
    sections: [
      { title: "Heinous offences by a child of 16 to 18", points: ["Heinous means an offence with a minimum sentence of seven years or more", "The Board makes a preliminary assessment within three months", "It looks at mental and physical capacity, understanding of consequences, and the circumstances", "It may take help from experienced psychologists or psycho-social workers", "The case may then go to the Children's Court; death or life without release cannot be given"] },
      { title: "Where psychologists help", points: ["Preliminary assessment for the Board", "Assessment and counselling in observation and special homes", "Individual care plans and family work", "Support for children in shelters through the Committee"] },
    ],
    useWhen: ["A child is arrested or found begging, abused or abandoned, or a court asks for a child's assessment"],
    cautions: ["Never handcuff, jail with adults or publish a child's identity", "A preliminary assessment is not a trial; do not decide guilt", "Sexual abuse of any child must be reported to the police or SJPU without delay under POCSO"],
    more: [
      { title: "Common confusion", points: ["The Board is for accused children; the Committee is for children needing care", "Being under 18 does not close a case; it changes how it is heard", "The preliminary assessment asks about capacity and understanding, not about mental illness only"] },
    ],
    example: {
      title: "A boy of 17 and a serious charge",
      lines: [
        "A boy of 17 in Delhi is accused of a heinous offence. The Board asks for a psychologist's help.",
        "Assessment covers intellect, maturity, impulse control, peer influence, family and substance use.",
        "The report describes his capacity and understanding plainly, without commenting on guilt.",
        "The Board uses it, with the social investigation report, to decide the next step.",
      ],
    },
    links: { ...L, related: ["assess-law-pocso", "assess-child", "assess-forensic-responsibility"] },
    source: SRC,
    keywords: ["juvenile justice", "jj act 2015", "jjb", "cwc", "child in conflict with law", "child in need of care", "preliminary assessment", "heinous offence", "children's court", "observation home"],
  },
];
