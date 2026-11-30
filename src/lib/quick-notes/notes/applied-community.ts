import type { Assessment, Source, Theory } from "../types";

/** Community psychology and public mental health in India. */
const SRC: Source = { basis: ["Textbook", "WHO", "MHCA 2017"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };
const L = { moduleId: "applied" } as const;

export const APPLIED_COMMUNITY: (Theory | Assessment)[] = [
  {
    id: "assess-public-mental-health-india",
    type: "assessment",
    title: "Public mental health in India: programmes, Tele-MANAS and task sharing",
    aka: ["National Mental Health Programme", "NMHP", "District Mental Health Programme", "DMHP", "Tele-MANAS", "14416", "Task sharing", "Treatment gap", "Mental health policy"],
    topic: "law",
    oneLine: "Care is moving from big hospitals to districts, primary care and phones, with trained non-specialists sharing the work.",
    measures: "How mental health care is organised and reached in India",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Milestones",
        table: {
          head: ["Year", "Step", "What it did"],
          rows: [
            ["1982", "National Mental Health Programme", "Set the aim of care for all, linked to general health care"],
            ["1996", "District Mental Health Programme", "A team per district: clinics, training, awareness, follow-up"],
            ["2014", "National Mental Health Policy", "Rights, recovery, and care across the community"],
            ["2015 to 16", "National Mental Health Survey", "About one adult in ten had a current disorder; most got no care"],
            ["2017", "Mental Healthcare Act", "A legal right to care; attempted suicide not punished"],
            ["2022", "Tele-MANAS", "A national helpline on 14416, round the clock, in many languages"],
          ],
        },
      },
    ],
    sections: [
      { title: "The district team", points: ["Psychiatrist, clinical psychologist, psychiatric social worker and psychiatric nurse", "Outpatient clinics at the district hospital and outreach to taluk level", "Training of medical officers, ASHAs and community health officers", "School, college and workplace awareness and suicide prevention"] },
      { title: "Task sharing, in practice", points: ["Lay counsellors deliver well-defined brief therapies, such as behavioural activation", "Specialists train, supervise and take complex and high-risk cases", "Primary care centres, now Ayushman Arogya Mandirs, include mental health in their services", "Indian trials in Goa found lay counsellors can treat depression and harmful drinking"] },
    ],
    useWhen: ["Planning care for a district, explaining services to a family, or linking a caller to local help"],
    cautions: ["Tele-MANAS links to care but does not replace emergency services; for immediate danger call 112", "Every service still checks risk; task sharing never means leaving a high-risk person with an untrained worker", "Programme details change; check current state arrangements"],
    more: [
      { title: "Common confusion", points: ["Treatment gap is the share who need care and get none, not the delay to diagnosis", "Task sharing shares tasks; it does not replace specialists", "The district programme is part of the national programme, not a separate scheme"] },
    ],
    example: {
      title: "A caller from a village in Bihar",
      lines: [
        "A man of 35 calls 14416 at night: no sleep for weeks, hopeless, has thought of dying but no plan.",
        "Tier 1 counsellor listens, checks risk, agrees a safety plan, and asks who is at home.",
        "The counsellor transfers him on the same call to a tier 2 psychologist for a tele-consult.",
        "He is linked to the district team clinic, and the ASHA visits that week.",
      ],
    },
    links: { ...L, related: ["assess-crisis-suicidal", "assess-law-mhca", "theory-community-psychology"] },
    source: SRC,
    keywords: ["nmhp", "dmhp", "district mental health programme", "tele-manas", "14416", "task sharing", "treatment gap", "nmhs", "mental health policy", "ayushman arogya mandir", "asha", "lay counsellor"],
  },
  {
    id: "theory-community-psychology",
    type: "theory",
    title: "Community psychology: prevention, empowerment and belonging",
    aka: ["Community psychology", "Caplan prevention levels", "Primary prevention", "Empowerment", "Sense of community", "Stigma reduction", "Ecological approach"],
    topic: "basics",
    oneLine: "Look beyond the individual to families, groups and systems; prevent early, build local strength, and give people power over their care.",
    who: "Gerald Caplan, Julian Rappaport, James Kelly, David McMillan and David Chavis",
    coreIdea: "Distress is shaped by settings such as poverty, caste, gender and stigma, so help must reach those settings too.",
    tables: [
      {
        title: "Caplan's levels of prevention",
        table: {
          head: ["Level", "Aim", "Indian example"],
          rows: [
            ["Primary", "Stop problems before they start", "Life skills classes for every Class 8 student"],
            ["Secondary", "Find and treat early", "Screening new mothers for depression at immunisation visits"],
            ["Tertiary", "Reduce disability from an existing illness", "Day care and job training for long-term schizophrenia"],
          ],
        },
      },
      {
        title: "Sense of community (McMillan and Chavis)",
        table: {
          head: ["Element", "Means"],
          rows: [
            ["Membership", "Belonging and knowing who is in the group"],
            ["Influence", "The person shapes the group and the group shapes the person"],
            ["Meeting needs", "Being part of the group meets real needs"],
            ["Shared emotional connection", "Shared history, places and experiences"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Empowerment", means: "People and communities gaining control over the things that affect their lives" },
      { term: "Ecological view", means: "The person within family, school, community and policy, all acting on each other" },
      { term: "Contact intervention", means: "Meeting people with lived experience; one of the best ways to reduce stigma" },
      { term: "Community capacity", means: "Local people and groups trained and resourced to help each other" },
    ],
    inTheClinic: [
      "Ask what in the client's setting keeps the problem going: debt, housing, caste, violence",
      "Link people to social benefits as well as therapy: pensions, disability certificates, self-help groups",
      "Use people with lived experience in awareness work, with their consent",
    ],
    limits: ["Community programmes are hard to test in trials", "Change at the policy level is slow and outside one psychologist's control"],
    more: [
      { title: "Common confusion", points: ["Screening is secondary prevention, not primary", "Biological messages alone can raise fear of people with mental illness", "Empowerment is not giving advice; it is sharing power"] },
    ],
    example: {
      title: "Villagers as first helpers",
      lines: [
        "In a rural block in Gujarat, villagers are trained to spot distress and offer basic support.",
        "They help people reach the primary health centre and apply for disability pensions.",
        "The district team supervises them monthly and takes referrals.",
        "More people come early, and families know where to go when someone relapses.",
      ],
    },
    links: { ...L, related: ["assess-public-mental-health-india", "assess-multicultural-india"] },
    source: SRC,
    keywords: ["community psychology", "caplan", "primary prevention", "secondary prevention", "tertiary prevention", "empowerment", "rappaport", "sense of community", "mcmillan chavis", "stigma", "contact", "ecological"],
  },
];
