import type { Assessment, Source } from "../types";

/**
 * Law and ethics quick guides for the Indian clinic. Plain summaries of the
 * Acts; section numbers are left out on purpose. For a real case, read the Act
 * and ask the treating psychiatrist or the hospital's legal cell.
 */
const SRC: Source = { basis: ["MHCA 2017", "Textbook"], checkedBy: "Quick Notes builder, against named sources", checkedOn: "2026-11-28", clinician: "pending" };
const LAW = { moduleId: "ethics-law" } as const;

export const LAW_NOTES: Assessment[] = [
  {
    id: "assess-law-mhca",
    type: "assessment",
    title: "Mental Healthcare Act 2017: what a trainee must know",
    aka: ["MHCA", "MHCA 2017", "Mental Healthcare Act", "Mental health law India"],
    topic: "law",
    oneLine: "A rights-based law: a right to mental healthcare, capacity presumed, advance directives and a nominated representative.",
    measures: "Rights of persons with mental illness and rules for admission and treatment",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Key parts",
        table: {
          head: ["Part", "What it means in the clinic"],
          rows: [
            ["Right to access care", "Affordable, good-quality care from government services, without discrimination"],
            ["Capacity", "Presumed; judged for each decision: can the person understand, weigh and communicate it?"],
            ["Advance directive", "An adult can write how they wish to be treated, or not, if they later lose capacity"],
            ["Nominated representative", "An adult can name someone to support decisions when capacity is lost"],
            ["Independent admission", "The person chooses admission and can ask to leave; a mental health professional may hold discharge briefly (up to 24 hours) to assess"],
            ["Supported admission", "When capacity is lost and there is risk; strict time limits and Board oversight"],
            ["Attempted suicide", "Presumed to be under severe stress; not to be tried and punished; the State must offer care"],
            ["Banned practices", "Chaining, ECT without anaesthesia and muscle relaxant, ECT in minors except under strict rules, sterilisation as a treatment"],
          ],
        },
      },
    ],
    sections: [
      { title: "Other rights", points: ["Confidentiality of information and records", "Access to one's own medical records, with limited exceptions", "Live in the community, not in an institution only for lack of family", "Protection from cruel, inhuman or degrading treatment", "Information about one's rights and illness in a language one understands"] },
      { title: "Who counts", points: ["Clinical psychologists with an RCI-recognised qualification count as mental health professionals; trainees work under their supervision", "Mental Health Review Boards oversee admissions and complaints"] },
    ],
    useWhen: ["Any admission discussion, any patient brought after a suicide attempt, and any refusal of treatment"],
    cautions: ["Never tell a patient they will face police action for a suicide attempt", "Capacity is about one decision at one time, not about a diagnosis"],
    links: { ...LAW, related: ["assess-law-consent", "assess-law-confidentiality", "assess-crisis-suicidal"] },
    source: SRC,
    keywords: ["mhca", "advance directive", "nominated representative", "capacity", "supported admission", "suicide decriminalised", "review board"],
  },
  {
    id: "assess-law-pocso",
    type: "assessment",
    title: "POCSO Act: when a child discloses sexual abuse",
    aka: ["POCSO", "Protection of Children from Sexual Offences Act", "Child sexual abuse law", "Mandatory reporting"],
    topic: "law",
    oneLine: "Anyone who knows or suspects sexual abuse of a person under 18 must report it to the police; not reporting is an offence.",
    measures: "Duties when a child under 18 is, or may be, sexually abused",
    measuresLabel: "Covers",
    sections: [
      { title: "What you must do", steps: true, points: ["Listen calmly; do not question in detail or lead the child", "Tell the child you believe them and it is not their fault; do not promise secrecy", "Make sure the child is safe now", "Report without delay to the police or special juvenile police unit, as your hospital protocol says", "Inform your supervisor and the treating psychiatrist the same day", "Write what the child said in their own words, with the date and time"] },
      { title: "Points to remember", points: ["The duty applies even if the family asks you not to report", "A child under 18 cannot legally consent to sexual acts, even if the teenager says it was willing", "The child's identity must be kept private, including in records shared outside", "The child's statement is usually recorded at a place where the child feels safe, by a woman officer where possible", "Childline 1098 and the 112 emergency line can help with safety"] },
    ],
    useWhen: ["Any disclosure, suspicion, or sign of sexual abuse in a person under 18, including teenage relationships"],
    cautions: ["Do not investigate yourself or confront the alleged abuser", "Do not interview the child repeatedly: it harms the child and the case", "Ask your supervisor when unsure; delay is not an option"],
    links: { ...LAW, related: ["assess-crisis-disclosure", "assess-law-confidentiality", "assess-child"] },
    source: SRC,
    keywords: ["pocso", "child sexual abuse", "mandatory reporting", "childline", "1098", "special juvenile police unit"],
  },
  {
    id: "assess-law-rpwd",
    type: "assessment",
    title: "RPwD Act 2016: disability and certificates",
    aka: ["RPwD", "RPWD Act", "Rights of Persons with Disabilities Act", "Disability certificate", "UDID"],
    topic: "law",
    oneLine: "Mental illness, intellectual disability, autism and learning disabilities count; a certificate opens education, job and welfare benefits.",
    measures: "Disability rights, certification and benefits",
    measuresLabel: "Covers",
    sections: [
      { title: "Disabilities relevant to us", points: ["Mental illness", "Intellectual disability", "Autism spectrum disorder", "Specific learning disabilities", "Chronic neurological conditions and multiple disabilities"] },
      { title: "Benefits", points: ["Benchmark disability means 40 percent or more, certified", "Reserved seats in higher education and government jobs for benchmark disabilities", "Free education for children with benchmark disabilities, roughly 6 to 18 years", "A Unique Disability ID (UDID) card is issued with the certificate", "Limited guardianship for support in legal decisions, not full guardianship"] },
      { title: "Assessment tools used for certificates", points: ["Intellectual disability: IQ with adaptive functioning (for example VSMS)", "Autism: ISAA, the Indian scale for assessment of autism", "Mental illness: IDEAS, the Indian disability evaluation scale", "Learning disability: a standard battery and school records"] },
    ],
    useWhen: ["Families ask about certificates, school or exam concessions, pensions or job quotas"],
    cautions: ["Certificates are issued by the authorised medical board, not by one psychologist", "Explain benefits and possible stigma so the family can decide"],
    links: { ...LAW, related: ["assess-iq-india", "assess-learning-disorder", "criteria-autism"] },
    source: SRC,
    keywords: ["rpwd", "disability certificate", "udid", "benchmark disability", "isaa", "ideas", "40 percent"],
  },
  {
    id: "assess-law-consent",
    type: "assessment",
    title: "Informed consent: adults, minors and capacity",
    aka: ["Consent", "Informed consent", "Assent", "Capacity to consent"],
    topic: "law",
    oneLine: "Consent is valid when the person has capacity, understands what is offered, and chooses freely; minors give assent and a parent consents.",
    measures: "How to take valid consent for assessment, therapy, testing and recording",
    measuresLabel: "Covers",
    sections: [
      { title: "Three parts", points: ["Capacity: can understand the information, weigh the results, and communicate a choice", "Information: what you will do, why, the benefits, risks, other options, and that they can refuse", "Free choice: no pressure from family, staff or fear of losing care"] },
      { title: "In practice", steps: true, points: ["Explain in the person's language and check understanding", "Take written consent for testing, audio or video recording, research and teaching use", "Under 18: consent from a parent or guardian, and the child's own assent", "If capacity is lost, follow the advance directive and the nominated representative", "Record what was explained and what was agreed"] },
    ],
    useWhen: ["Before every assessment, test, recording or new treatment"],
    cautions: ["Consent can be withdrawn at any time", "A family member cannot consent for an adult who has capacity", "Illiteracy is not incapacity: read it out and use a thumb impression with a witness if needed"],
    links: { ...LAW, related: ["assess-law-mhca", "assess-law-confidentiality"] },
    source: SRC,
    keywords: ["consent", "assent", "capacity", "recording consent", "minor"],
  },
  {
    id: "assess-law-confidentiality",
    type: "assessment",
    title: "Confidentiality and its limits",
    aka: ["Confidentiality", "Privacy", "Duty to warn", "Breaking confidentiality"],
    topic: "law",
    oneLine: "What a patient tells you stays private, except when sharing is needed to prevent serious harm, the law requires it, or the person agrees.",
    measures: "When you may, and when you must, share what a patient told you",
    measuresLabel: "Covers",
    tables: [
      {
        title: "When information can be shared",
        table: {
          head: ["Situation", "What to do"],
          rows: [
            ["The person agrees", "Share only what is agreed, with whom it is agreed"],
            ["Within the treating team", "Share what is needed for care"],
            ["Serious risk to the person's life", "Share with family or services to keep them safe; tell the person you are doing so"],
            ["Serious risk to someone else", "Inform the supervisor and the psychiatrist; protect the person at risk"],
            ["Sexual abuse of a child", "Report under POCSO; the family cannot waive this"],
            ["Court order", "Share what the court asks for, through the hospital's process"],
          ],
        },
      },
    ],
    sections: [{ title: "Say it at the start", points: ["'What you tell me stays between us and the team caring for you.'", "'If I feel your life or someone else's is in danger, I will need to tell someone, and I will tell you first.'", "With teenagers: say clearly what parents will and will not be told"] }],
    useWhen: ["The first session with every patient, and any time a risk or abuse disclosure comes up"],
    cautions: ["Share only the minimum needed", "Never discuss patients in corridors, lifts or WhatsApp groups", "Remove names and identifying details in teaching and case presentations"],
    links: { ...LAW, related: ["assess-law-pocso", "assess-law-consent", "assess-session-notes"] },
    source: SRC,
    keywords: ["confidentiality", "privacy", "duty to warn", "limits", "whatsapp"],
  },
  {
    id: "assess-law-domestic-violence",
    type: "assessment",
    title: "Domestic violence: what to do in the clinic",
    aka: ["Domestic violence", "PWDVA", "Protection of Women from Domestic Violence Act", "Intimate partner violence"],
    topic: "law",
    oneLine: "Ask in private, believe the person, plan for safety, and explain the help the law gives through protection officers and helplines.",
    measures: "Screening, safety planning and legal routes for domestic violence",
    measuresLabel: "Covers",
    sections: [
      { title: "Ask", steps: true, points: ["See the person alone; never ask in front of the partner or in-laws", "'Do you feel safe at home? Has anyone hurt you, threatened you or controlled your money?'", "Ask about children's safety", "Ask about weapons, threats to kill, strangling: these signal high danger"] },
      { title: "Help", points: ["Abuse can be physical, sexual, verbal, emotional or economic", "The Act gives protection orders, residence rights and maintenance through a protection officer and magistrate", "Women's helpline 181; emergency 112", "One Stop Centres in many districts give shelter, medical, legal and counselling help", "Make a safety plan: documents, money, phone numbers, a safe place to go"] },
    ],
    useWhen: ["Unexplained injuries, depression or anxiety in a married woman, a partner who will not leave the room, or any disclosure"],
    cautions: ["Do not push the person to leave; respect their choice and pace", "If a child is abused, child protection duties apply", "Record injuries and words exactly; records may help later"],
    links: { ...LAW, related: ["assess-law-confidentiality", "assess-crisis-suicidal"] },
    source: SRC,
    keywords: ["domestic violence", "pwdva", "181", "one stop centre", "safety plan", "protection officer"],
  },
];
