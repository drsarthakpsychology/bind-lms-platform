import type { Source, Theory } from "../types";

/** Personality: psychodynamic, trait, humanistic and social cognitive approaches, and how personality is assessed. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Quick Notes builder, against standard personality textbooks", checkedOn: "2026-11-29", clinician: "pending" };

const confusions = (points: string[]) => ({ title: "Common confusions", points });

export const CORE_PERSONALITY: Theory[] = [
  {
    id: "theory-personality-psychodynamic",
    type: "theory",
    title: "Psychodynamic theories of personality",
    aka: ["Freud", "Id ego superego", "Topographic model", "Unconscious", "Jung", "Collective unconscious", "Archetypes", "Adler", "Inferiority complex", "Horney", "Basic anxiety", "Neo-Freudians", "Object relations", "Klein", "Winnicott"],
    topic: "theory",
    oneLine: "Personality grows from unconscious conflicts shaped in early life; Freud's followers moved the focus from sex to social needs.",
    who: "Sigmund Freud, Carl Jung, Alfred Adler, Karen Horney, Erich Fromm, Melanie Klein, Donald Winnicott",
    coreIdea: "What we do is driven by forces we are not aware of, and childhood leaves a lasting mark.",
    tables: [
      {
        title: "Freud's two maps of the mind",
        table: {
          head: ["Part", "Works on", "Job"],
          rows: [
            ["Id", "Pleasure principle", "Raw drives, wants them met now; fully unconscious"],
            ["Ego", "Reality principle", "Finds realistic ways to meet drives; uses defences"],
            ["Superego", "Morality", "Conscience and ideals, taken in from parents"],
            ["Conscious", "Awareness", "What we know right now"],
            ["Preconscious", "Can be recalled", "A friend's phone number you can bring to mind"],
            ["Unconscious", "Hidden", "Wishes and memories that show in dreams, slips and symptoms"],
          ],
        },
      },
      {
        title: "Freud's followers",
        table: {
          head: ["Thinker", "Key idea"],
          rows: [
            ["Jung", "Collective unconscious with archetypes (shadow, anima, persona); introvert and extravert"],
            ["Adler", "Striving to overcome inferiority; birth order; social interest"],
            ["Horney", "Basic anxiety from insecure childhood; moving towards, against or away from people"],
            ["Fromm", "Escape from freedom; character shaped by society"],
            ["Sullivan", "Personality as interpersonal patterns"],
            ["Klein", "Infant's inner world; good and bad objects; splitting"],
            ["Winnicott", "Good enough mother; holding environment; transitional object"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Libido", means: "Freud's sexual and life energy" },
      { term: "Fixation", means: "Getting stuck at a psychosexual stage, leaving adult traits" },
      { term: "Free association", means: "Saying whatever comes to mind, to reach the unconscious" },
      { term: "Archetype", means: "Jung: inherited universal images, such as the wise old man or the mother" },
      { term: "Inferiority complex", means: "Adler: deep feelings of not being good enough, and overcompensation" },
      { term: "Transitional object", means: "Winnicott: a blanket or toy that comforts a child through separation" },
    ],
    inTheClinic: [
      "Psychodynamic therapy explores repeating patterns in relationships, including with the therapist",
      "Transference: the client feels towards the therapist as towards an important past figure",
      "Projective tests such as the TAT and Rorschach grew from the idea of hidden motives",
      "Short term psychodynamic therapy has evidence for depression and some personality problems",
    ],
    limits: [
      "Many of Freud's ideas are hard to test or to prove wrong",
      "Freud built theory from a small group of Viennese patients, mostly women",
      "Some ideas, such as unconscious processing and defences, have later research support",
    ],
    more: [
      confusions([
        "The id, ego and superego are the structural model; conscious, preconscious, unconscious the topographic",
        "Jung's introversion and extraversion are about the direction of energy, not shyness",
        "Adler's inferiority is a normal spur to growth; the complex is when it becomes crippling",
        "Neo-Freudians kept the unconscious but put social and cultural forces in place of sex",
      ]),
    ],
    example: {
      title: "A manager who cannot stand criticism",
      lines: [
        "Mr Rao, 40, in Visakhapatnam, explodes whenever his boss gives feedback, then feels ashamed",
        "He grew up with a father who mocked every mistake",
        "Adler would point to deep feelings of inferiority and overcompensation by anger",
        "In therapy he notices he expects the therapist to mock him too: transference",
        "Seeing the old pattern helps him pause and hear feedback as information",
      ],
    },
    links: { moduleId: "personality-theories", related: ["theory-defences", "theory-development", "theory-personality-traits"] },
    source: SRC,
    keywords: ["Freud", "id", "ego", "superego", "unconscious", "Jung", "Adler", "Horney", "Fromm", "Sullivan", "Klein", "Winnicott", "Kohut", "archetype", "persona", "shadow"],
  },
  {
    id: "theory-personality-traits",
    type: "theory",
    title: "Trait and type theories, and how personality is measured",
    aka: ["Trait theory", "Allport", "Cattell 16PF", "Eysenck PEN", "Big Five", "OCEAN", "Five factor model", "HEXACO", "Type A", "MBTI", "Personality assessment", "MMPI", "Projective tests", "Lexical hypothesis"],
    topic: "theory",
    oneLine: "Traits are stable tendencies that can be measured and compared; most research now settles on five broad ones.",
    who: "Gordon Allport, Raymond Cattell, Hans Eysenck, Costa and McCrae, Goldberg, Ashton and Lee",
    coreIdea: "Personality can be described by where a person falls on a few broad dimensions.",
    tables: [
      {
        title: "The main trait models",
        table: {
          head: ["Model", "Who", "Dimensions"],
          rows: [
            ["Cardinal, central, secondary", "Allport", "One ruling trait (rare), 5 to 10 central ones, many minor ones"],
            ["16 source traits", "Cattell", "Found by factor analysis of words and ratings: the 16PF"],
            ["PEN", "Eysenck", "Psychoticism, extraversion, neuroticism, each with a biological basis"],
            ["Big Five", "Costa and McCrae, Goldberg", "Openness, conscientiousness, extraversion, agreeableness, neuroticism"],
            ["HEXACO", "Ashton and Lee", "Big Five plus honesty humility"],
          ],
        },
      },
      {
        title: "Ways to assess personality",
        table: {
          head: ["Method", "Examples", "Strength and weakness"],
          rows: [
            ["Self report inventory", "NEO PI-R, 16PF, EPQ, MMPI-2", "Quick and normed; open to faking good or bad"],
            ["Projective", "Rorschach, TAT, sentence completion", "Rich material; reliability and validity are weaker"],
            ["Behavioural observation", "Rating behaviour in real or role play settings", "Direct; time consuming"],
            ["Interview", "Structured clinical interviews", "Flexible; depends on the interviewer"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Lexical hypothesis", means: "Important traits become words in a language, so trait words can be factor analysed" },
      { term: "Source and surface traits", means: "Cattell: deep factors that underlie visible clusters of behaviour" },
      { term: "Introvert and extravert (Eysenck)", means: "Introverts have higher resting cortical arousal, so seek less stimulation" },
      { term: "Type A", means: "Competitive, hurried, hostile; hostility is the part linked to heart disease" },
      { term: "Validity scales", means: "MMPI scales such as L, F and K that check honest, careful answering" },
      { term: "Person situation debate", means: "Mischel: traits predict single acts poorly; behaviour varies by setting" },
    ],
    inTheClinic: [
      "High neuroticism raises risk for anxiety and depression; it is a target for therapy, not a fixed fate",
      "Low conscientiousness predicts poor medicine adherence; build reminders and routines",
      "The MMPI is used in clinical and forensic settings; check its Indian adaptation and norms",
      "Never use a personality test alone to label someone; combine with history and interview",
    ],
    limits: [
      "Traits describe more than they explain why people differ",
      "The MBTI is popular in workplaces but has weak test retest reliability and forces types",
      "The Big Five came mainly from English words; other languages find similar, not identical, factors",
    ],
    more: [
      confusions([
        "Eysenck's psychoticism means toughness and coldness, not psychosis",
        "A type is a category (A or B); a trait is a dimension on which everyone has a score",
        "Neuroticism in the Big Five is emotional instability, not the old diagnosis of neurosis",
        "The 16PF is Cattell's, the EPQ is Eysenck's and the NEO PI-R is Costa and McCrae's",
      ]),
    ],
    example: {
      title: "Selecting a counsellor for a helpline",
      lines: [
        "A Pune NGO wants calm, reliable volunteers for a night helpline",
        "They give a Big Five inventory: low neuroticism and high conscientiousness and agreeableness help",
        "One applicant scores very high agreeableness and very low neuroticism, almost too good",
        "Checking a lie or social desirability scale shows likely faking good",
        "The final choice uses the test, a role play call and references together",
      ],
    },
    links: { moduleId: "personality-theories", related: ["assess-iq-personality", "theory-personality-psychodynamic", "theory-personality-humanistic-social"] },
    source: SRC,
    keywords: ["Allport", "Cattell", "Eysenck", "16PF", "EPQ", "NEO", "Big Five", "OCEAN", "HEXACO", "MMPI", "Rorschach", "TAT", "MBTI", "Type A", "factor analysis"],
  },
  {
    id: "theory-personality-humanistic-social",
    type: "theory",
    title: "Humanistic and social cognitive theories of personality",
    aka: ["Carl Rogers", "Self concept", "Conditions of worth", "Unconditional positive regard", "Congruence", "Maslow", "Self-actualisation", "Bandura", "Reciprocal determinism", "Self-efficacy", "Rotter", "Locus of control", "Mischel", "CAPS", "George Kelly", "Personal constructs"],
    topic: "theory",
    oneLine: "Humanists see people growing when accepted; social cognitive theorists see personality in how we think, expect and act in situations.",
    who: "Carl Rogers, Abraham Maslow, Albert Bandura, Julian Rotter, Walter Mischel, George Kelly",
    coreIdea: "People are active agents: their view of themselves and their expectations shape what they become.",
    tables: [
      {
        title: "Humanistic ideas",
        table: {
          head: ["Idea", "Who", "Meaning"],
          rows: [
            ["Actualising tendency", "Rogers", "An inborn drive to grow and fulfil one's potential"],
            ["Conditions of worth", "Rogers", "Love given only when the child behaves a certain way"],
            ["Incongruence", "Rogers", "A gap between the self concept and actual experience, causing anxiety"],
            ["Unconditional positive regard", "Rogers", "Acceptance without conditions, which allows growth"],
            ["Hierarchy of needs", "Maslow", "Lower needs first, self-actualisation at the top"],
            ["Peak experiences", "Maslow", "Moments of deep joy and unity, common in self-actualisers"],
          ],
        },
      },
      {
        title: "Social cognitive ideas",
        table: {
          head: ["Idea", "Who", "Meaning"],
          rows: [
            ["Reciprocal determinism", "Bandura", "Person, behaviour and environment all shape each other"],
            ["Self-efficacy", "Bandura", "Belief that one can do a specific task; grows from success, models, persuasion, mood"],
            ["Locus of control", "Rotter", "Internal: 'I control what happens'. External: fate, luck, others"],
            ["CAPS", "Mischel and Shoda", "Stable if-then patterns: 'if criticised, then withdraws'"],
            ["Personal constructs", "Kelly", "Each person as a scientist, judging the world by bipolar constructs"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Self concept", means: "How a person sees themselves: real self and ideal self" },
      { term: "Fully functioning person", means: "Rogers: open to experience, living in the present, trusting oneself" },
      { term: "Q-sort", means: "Sorting cards about oneself to compare real and ideal self" },
      { term: "Expectancy", means: "Rotter: how likely a behaviour is to bring a reward" },
      { term: "Role Construct Repertory Test", means: "Kelly's rep grid for finding a person's constructs" },
    ],
    inTheClinic: [
      "Person centred counselling rests on empathy, genuineness and unconditional positive regard",
      "Self-efficacy predicts who starts and sticks with exercise, quitting smoking or therapy homework",
      "External locus of control is linked with helplessness; small mastery tasks shift it",
      "Repertory grids are used in research and therapy to map how a client sees people",
    ],
    limits: [
      "Humanistic ideas are hard to measure and can seem too optimistic about human nature",
      "Self-actualisation reflects individualist values; in India, growth often means duty and relationships",
      "Social cognitive theory says less about emotion, biology and the unconscious",
    ],
    more: [
      confusions([
        "Self-efficacy is about a specific task; self-esteem is about overall worth",
        "Locus of control is Rotter's; self-efficacy is Bandura's",
        "Unconditional positive regard accepts the person, not every behaviour",
        "Mischel did not deny personality; he said it shows as if-then patterns across situations",
      ]),
    ],
    example: {
      title: "A student who will not raise her hand",
      lines: [
        "Sana, 19, in Bhopal, knows the answers but never speaks in class",
        "She says 'I am not a speaking type'; her self-efficacy for speaking is low",
        "Her counsellor plans steps: ask one question to a friend, then the teacher after class, then in class",
        "Each success, plus watching a shy friend manage it, raises self-efficacy",
        "Bandura's reciprocal determinism: speaking up changes how teachers respond, which helps again",
      ],
    },
    links: { moduleId: "personality-theories", related: ["theory-personality-traits", "theory-cognitive-learning", "theory-motivation"] },
    source: SRC,
    keywords: ["Rogers", "Maslow", "self concept", "congruence", "empathy", "genuineness", "Bandura", "self-efficacy", "Rotter", "locus of control", "Mischel", "Shoda", "Kelly", "repertory grid", "existential", "May", "Frankl"],
  },
];
