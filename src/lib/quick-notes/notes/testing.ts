import type { Assessment, Source } from "../types";

/**
 * Psychological testing in Indian clinics, and child assessment. Test names
 * and age ranges are as the test manuals give them; use the manual itself
 * for administration and norms.
 */
const SRC: Source = { basis: ["Scale manual", "Textbook", "DSM-5-TR"], checkedBy: "Quick Notes builder, against named sources", checkedOn: "2026-11-28", clinician: "pending" };

export const TESTING: Assessment[] = [
  {
    id: "assess-iq-india",
    type: "assessment",
    title: "IQ and social maturity tests used in India",
    aka: ["MISIC", "Binet-Kamat", "BKT", "VSMS", "Vineland Social Maturity Scale", "Bhatia battery", "WAPIS", "Raven's matrices", "DST"],
    topic: "assessment",
    oneLine: "Pick the test by age, language and what you need: verbal and performance IQ, a non-verbal estimate, or everyday social skills.",
    measures: "Intellectual ability and adaptive (social) functioning",
    whoFills: "clinician",
    tables: [
      {
        title: "Common tests",
        table: {
          head: ["Test", "Ages", "Gives", "Note"],
          rows: [
            ["MISIC (Indian adaptation of the WISC)", "About 6 to 15 years", "Verbal, performance and full scale IQ", "Old norms; still widely used in clinics"],
            ["Binet-Kamat Test", "About 3 to 22 years", "Mental age and IQ", "Indian adaptation of the Stanford-Binet; language heavy"],
            ["Bhatia's Battery of Performance Tests", "Adolescents and adults", "Performance IQ", "Five subtests, little language needed"],
            ["WAPIS", "Adults", "Performance IQ", "Indian adaptation of the Wechsler performance tests"],
            ["Raven's Progressive Matrices", "Children (coloured) and adults (standard)", "Non-verbal reasoning", "Useful across languages"],
            ["Seguin Form Board", "Young children", "A rough performance estimate", "Speed of fitting shapes"],
            ["VSMS (Vineland Social Maturity Scale, Indian adaptation)", "Birth to about 15 years", "Social age and social quotient", "From an informant, usually a parent"],
            ["Developmental Screening Test", "Birth to about 15 years", "Developmental age and quotient", "Quick screen of milestones"],
          ],
        },
      },
    ],
    sections: [
      { title: "Intellectual disability needs both", points: ["Low intellectual ability on a standard test", "Low adaptive functioning: self-care, communication, social and practical skills (VSMS helps)", "Onset in the developmental period", "Severity is judged by adaptive functioning, not by IQ alone"] },
      { title: "Before you test", steps: true, points: ["Check hearing, vision, motor problems and the main language", "Rapport and a rest break for young children", "Note effort, attention and anxiety in the report", "Use the manual's instructions and norms exactly"] },
    ],
    useWhen: ["School difficulties, suspected intellectual disability, disability certificates, and before therapy planning"],
    cautions: ["Old norms can overestimate IQ today: note the test year", "A test in a second language underestimates ability", "Report what the scores mean for daily life, not only the number"],
    links: { moduleId: "assessment", summaryId: "assessment", related: ["assess-iq-personality", "assess-child", "assess-report-writing", "assess-law-rpwd"] },
    source: SRC,
    keywords: ["misic", "binet kamat", "vsms", "social quotient", "bhatia", "raven", "intellectual disability", "iq test india"],
  },
  {
    id: "assess-projective",
    type: "assessment",
    title: "Projective tests: Rorschach, TAT, CAT and others",
    aka: ["Projective tests", "Rorschach", "TAT", "Thematic Apperception Test", "CAT", "Sentence completion", "Draw a person", "HTP"],
    topic: "assessment",
    oneLine: "Open tasks with no right answer; how the person responds shows their ways of seeing, feeling and relating, read with care.",
    measures: "Personality style, conflicts, thought quality and relationships, from open responses",
    whoFills: "clinician",
    tables: [
      {
        title: "The main tests",
        table: {
          head: ["Test", "The task", "Gives"],
          rows: [
            ["Rorschach", "Ten inkblots: 'What might this be?'", "Perception, thought quality, emotional control; scored by a set system"],
            ["TAT", "Tell a story about picture cards", "Needs, conflicts, how people and relationships are seen"],
            ["CAT", "Stories to animal pictures, for children", "A child's worries and family relationships"],
            ["Sentence completion", "Finish sentences such as 'My mother...'", "Attitudes to family, self, fears, goals"],
            ["Draw a Person, House Tree Person", "Draw on blank paper", "Rapport tool; rough maturity and self-image ideas"],
          ],
        },
      },
    ],
    sections: [{ title: "Use well", points: ["Use a recognised scoring system for the Rorschach and keep to it", "Indian adaptations of the TAT and CAT exist; prefer them where they fit", "Combine with interview and objective tests; never interpret one sign alone", "Record responses word for word"] }],
    useWhen: ["Unclear psychosis, personality assessment, guarded patients, and children who talk more easily through stories"],
    cautions: ["Drawings alone do not diagnose anything", "Cultural meanings of colours, animals and scenes differ: interpret with care", "Needs supervised training"],
    links: { moduleId: "assessment", summaryId: "assessment", related: ["assess-iq-personality", "assess-report-writing"] },
    source: SRC,
    keywords: ["rorschach", "tat", "cat", "projective", "inkblot", "sentence completion", "draw a person"],
  },
  {
    id: "assess-neuropsych",
    type: "assessment",
    title: "Neuropsychological testing basics",
    aka: ["Neuropsychology", "NIMHANS battery", "PGI memory scale", "Bender Gestalt", "Trail making", "Stroop", "WCST"],
    topic: "assessment",
    oneLine: "Detailed tests of attention, memory, language, visuospatial and executive skills, to map strengths and weaknesses after brain illness.",
    measures: "Specific thinking skills and how they relate to brain function",
    whoFills: "clinician",
    tables: [
      {
        title: "Domains and examples",
        table: {
          head: ["Domain", "Example tests"],
          rows: [
            ["Attention and speed", "Digit span, trail making A, digit symbol"],
            ["Executive function", "Trail making B, Stroop, Wisconsin Card Sorting Test, verbal fluency"],
            ["Memory", "PGI Memory Scale, word list learning, complex figure recall"],
            ["Visuospatial and motor", "Bender Visual Motor Gestalt Test, complex figure copy"],
            ["Indian batteries", "NIMHANS Neuropsychology Battery (adult and child versions)"],
          ],
        },
      },
    ],
    useWhen: ["Head injury, epilepsy, stroke, dementia that is unclear, long-term alcohol use, and before rehabilitation plans"],
    cautions: ["Mood, effort and education affect every score", "Compare with norms for age and education", "Results describe function; brain scans describe structure"],
    links: { moduleId: "neurocognitive", summaryId: "dementia", related: ["assess-mmse-moca", "assess-report-writing"] },
    source: SRC,
    keywords: ["neuropsychology", "executive function", "memory test", "bender", "pgi", "nimhans battery"],
  },
  {
    id: "assess-child",
    type: "assessment",
    title: "Child and adolescent assessment",
    aka: ["Child assessment", "Child history", "Developmental history", "Adolescent interview", "HEADSS"],
    topic: "child",
    oneLine: "Many informants, development from birth, school, play and family, the child seen alone, and safety always checked.",
    measures: "A child's development, behaviour, emotions and the system around them",
    measuresLabel: "Covers",
    whoFills: "mixed",
    sections: [
      { title: "History from parents", steps: true, points: ["The complaint, in the parents' words and the teacher's", "Pregnancy, birth (term, cry, weight), early illness, fits", "Milestones: smiling, sitting, walking, first words, toilet training", "School: class, marks, teacher remarks, repeated years, bullying", "Play, friends, screen time, sleep, diet", "Family: who lives at home, conflict, discipline, illness, recent changes"] },
      { title: "With the child", points: ["Play, drawing or a story first to build rapport", "Ask simple questions about school, friends, worries and fears", "For teenagers, use HEADSS: home, education, activities, drugs, sexuality, suicide and safety", "See the adolescent alone for part of the visit, and explain confidentiality and its limits"] },
      { title: "Useful tools", points: ["Developmental Screening Test or VSMS for development and social age", "Parent and teacher forms such as Conners or SDQ for behaviour", "ISAA for autism, where trained", "Learning disability battery when school skills lag"] },
    ],
    useWhen: ["Behaviour problems, school refusal, delayed speech, learning difficulty, low mood in a teen, or any worry about abuse"],
    cautions: ["Ask about abuse in a safe way; a disclosure brings POCSO duties", "Do not label a child after one visit; observe across settings", "Check hearing and vision before testing"],
    links: { moduleId: "child", summaryId: "child", related: ["criteria-adhd", "criteria-autism", "assess-iq-india", "assess-law-pocso", "assess-crisis-disclosure"] },
    source: SRC,
    keywords: ["child history", "milestones", "headss", "school refusal", "conners", "sdq", "isaa"],
  },
  {
    id: "assess-learning-disorder",
    type: "assessment",
    title: "Specific learning disorder: assessment in India",
    aka: ["SLD", "Dyslexia", "Dysgraphia", "Dyscalculia", "Learning disability"],
    topic: "child",
    oneLine: "Reading, writing or maths well below the child's age and schooling, despite average ability and good teaching, lasting six months or more.",
    measures: "Whether school skill problems fit a specific learning disorder",
    measuresLabel: "Covers",
    whoFills: "clinician",
    sections: [
      { title: "Steps", steps: true, points: ["History from parents and school, with notebooks and report cards", "Rule out hearing, vision, absence from school, language of teaching", "Intelligence test to show ability is not low", "Curriculum-based tests of reading, spelling, writing and maths, against grade level", "Note the pattern: slow reading, letter reversals beyond age 7, poor spelling, number sense", "Write a report with clear school accommodations"] },
      { title: "Accommodations to recommend", points: ["Extra time, a reader or a writer in exams, as the board allows", "Exemption from a second or third language where permitted", "Use of a calculator for dyscalculia where allowed", "Remedial teaching by a special educator"] },
    ],
    useWhen: ["A child of average ability who struggles in reading, writing or maths from the early school years"],
    cautions: ["Specific learning disabilities count under the RPwD Act 2016; certificates are issued by the authorised board", "Check ADHD and anxiety, which often come with it"],
    links: { moduleId: "child", summaryId: "child", related: ["assess-child", "assess-iq-india", "assess-law-rpwd", "criteria-adhd"] },
    source: SRC,
    keywords: ["dyslexia", "sld", "learning disability", "remedial", "exam accommodation"],
  },
];
