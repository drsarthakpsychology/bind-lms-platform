import type { Source, Theory } from "../types";

/** Motivation and emotion. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Quick Notes builder, against standard motivation and emotion textbooks", checkedOn: "2026-11-29", clinician: "pending" };

const confusions = (points: string[]) => ({ title: "Common confusions", points });

export const CORE_MOTIVATION: Theory[] = [
  {
    id: "theory-motivation",
    type: "theory",
    title: "Theories of motivation",
    aka: ["Motivation", "Drive reduction theory", "Hull", "Arousal theory", "Yerkes-Dodson law", "Incentive theory", "Maslow hierarchy", "Self-determination theory", "Intrinsic motivation", "Overjustification effect", "Achievement motivation", "McClelland", "Goal setting", "Hunger"],
    topic: "theory",
    oneLine: "We are pushed by needs and drives, pulled by rewards and goals, and do our best work when we feel free, able and connected.",
    who: "Clark Hull, Yerkes and Dodson, Abraham Maslow, David McClelland, Deci and Ryan, Locke and Latham",
    coreIdea: "Motivation is what starts, steers and keeps up behaviour; it can come from inside or outside.",
    tables: [
      {
        title: "The main theories",
        table: {
          head: ["Theory", "Who", "Claim"],
          rows: [
            ["Instinct", "McDougall", "Inborn patterns drive behaviour; describes more than it explains"],
            ["Drive reduction", "Hull", "Needs create drives; we act to reduce them and return to balance"],
            ["Optimal arousal", "Yerkes and Dodson", "Performance is best at medium arousal, lower for hard tasks"],
            ["Incentive", "Many authors", "Outside rewards pull us, even with no need to reduce"],
            ["Hierarchy of needs", "Maslow", "Physiological, safety, belonging, esteem, then self-actualisation"],
            ["Self-determination", "Deci and Ryan", "Autonomy, competence and relatedness feed intrinsic motivation"],
            ["Achievement", "McClelland and Atkinson", "Need for achievement, power and affiliation; measured with the TAT"],
            ["Goal setting", "Locke and Latham", "Specific, hard goals with feedback raise performance"],
          ],
        },
      },
      {
        title: "Hunger in the body",
        table: {
          head: ["Signal", "Effect"],
          rows: [
            ["Ghrelin (from the stomach)", "Rises before meals, increases hunger"],
            ["Leptin (from fat cells)", "Signals energy stores, lowers appetite over time"],
            ["Lateral hypothalamus", "Damage in rats stopped eating"],
            ["Ventromedial hypothalamus", "Damage in rats led to overeating and obesity"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Homeostasis", means: "Keeping the body's inner state steady, as with temperature" },
      { term: "Intrinsic motivation", means: "Doing something for its own interest or joy" },
      { term: "Extrinsic motivation", means: "Doing something for a reward or to avoid punishment" },
      { term: "Overjustification effect", means: "Paying for an enjoyed activity can lower interest in it" },
      { term: "Approach and avoidance conflict", means: "Lewin: one goal with both good and bad sides, like a job far from home" },
      { term: "Need for achievement (nAch)", means: "Drive to master hard tasks; high scorers pick moderate risks" },
    ],
    inTheClinic: [
      "Motivational interviewing builds a client's own reasons for change, not outside pressure",
      "Behavioural activation uses small rewarding tasks to restart motivation in depression",
      "Exam anxiety follows Yerkes-Dodson: some arousal helps, too much spoils recall",
      "Goals in therapy work best when specific, measurable and chosen by the client",
    ],
    limits: [
      "Maslow's order is not fixed; people pursue belonging or meaning while hungry or unsafe",
      "Drive reduction cannot explain curiosity, thrill seeking or eating when not hungry",
      "Most studies of needs come from Western, educated samples",
    ],
    more: [
      confusions([
        "Drive theory pushes from inside; incentive theory pulls from outside",
        "Yerkes-Dodson: the best arousal level is lower for complex tasks than for simple ones",
        "Rewards do not always harm intrinsic interest; expected, controlling rewards do most harm",
        "Self-determination is not about being alone; relatedness is one of its three needs",
      ]),
    ],
    example: {
      title: "A child who stopped drawing",
      lines: [
        "Tara, 8, in Mysuru, drew for hours until her parents began paying 10 rupees a picture",
        "Now she draws only when paid, and quickly",
        "The reward turned an intrinsic activity into an extrinsic one: overjustification",
        "Her parents stop the payments and instead show interest in what she drew",
        "They let her choose what to draw (autonomy) and praise effort, not output",
      ],
    },
    links: { moduleId: "motivation-emotion", related: ["theory-emotion", "theory-personality-humanistic-social", "therapy-mi"] },
    source: SRC,
    keywords: ["Hull", "drive", "homeostasis", "arousal", "Yerkes-Dodson", "Maslow", "Deci", "Ryan", "autonomy", "competence", "relatedness", "McClelland", "nAch", "Locke", "ghrelin", "leptin", "hypothalamus", "Lewin"],
  },
  {
    id: "theory-emotion",
    type: "theory",
    title: "Theories of emotion",
    aka: ["Emotion", "James-Lange theory", "Cannon-Bard theory", "Schachter-Singer two factor theory", "Lazarus appraisal", "Zajonc", "Facial feedback", "Basic emotions", "Ekman", "Plutchik", "Emotion regulation", "Gross", "Emotional intelligence", "Amygdala"],
    topic: "theory",
    oneLine: "Emotion joins body change, feeling, thought and expression; theories argue over which comes first.",
    who: "William James and Carl Lange, Walter Cannon and Philip Bard, Schachter and Singer, Richard Lazarus, Robert Zajonc, Paul Ekman, James Gross",
    coreIdea: "The order of body change, appraisal and feeling is the heart of the debate.",
    tables: [
      {
        title: "The classic theories",
        table: {
          head: ["Theory", "Order of events", "Example: a dog barks at you"],
          rows: [
            ["James-Lange", "Event, body change, then feeling", "You tremble, then feel afraid"],
            ["Cannon-Bard", "Event, then body change and feeling at the same time", "Thalamus sends both signals at once"],
            ["Schachter-Singer", "Event, arousal, a cognitive label, then feeling", "Heart races; 'it is a dog', so fear"],
            ["Lazarus", "Event, appraisal, then arousal and feeling", "'Danger, and I cannot cope' brings fear"],
            ["Zajonc", "Feeling can come before any thinking", "Liking a face before knowing why"],
          ],
        },
      },
      {
        title: "Emotion regulation (Gross's process model)",
        table: {
          head: ["Stage", "Strategy", "Example"],
          rows: [
            ["Situation selection", "Choose where to go", "Skip the party where your ex will be"],
            ["Situation modification", "Change the setting", "Ask a friend to sit with you"],
            ["Attentional deployment", "Shift focus", "Look at the view, not the turbulence"],
            ["Cognitive change", "Reappraise", "'The interview is practice, not a verdict'"],
            ["Response modulation", "Change the reaction", "Slow breathing; hiding the feeling (suppression)"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Primary appraisal", means: "Lazarus: is this relevant, a threat, harm or challenge?" },
      { term: "Secondary appraisal", means: "Lazarus: can I cope, what can I do?" },
      { term: "Misattribution of arousal", means: "Feeling attraction on a shaky bridge, mistaking fear arousal for romance" },
      { term: "Facial feedback", means: "Making a facial expression can slightly change the feeling" },
      { term: "Basic emotions", means: "Ekman's six seen across cultures: happiness, sadness, fear, anger, surprise, disgust" },
      { term: "Display rules", means: "Cultural rules about when and how to show feelings" },
      { term: "Emotional intelligence", means: "Perceiving, using, understanding and managing emotions" },
    ],
    inTheClinic: [
      "CBT's link of thought to feeling follows appraisal theory: change the appraisal, change the emotion",
      "Reappraisal tends to help mental health; habitual suppression is linked with worse outcomes",
      "Panic often begins with misreading body arousal as danger, which then raises the arousal",
      "In Indian families, display rules may hide anger or sadness; ask about the body too",
    ],
    limits: [
      "James-Lange struggles because many emotions share similar body arousal",
      "Schachter and Singer's results have been hard to replicate fully",
      "Basic emotion lists vary by researcher, and some argue emotions are built from simpler parts",
    ],
    more: [
      confusions([
        "James-Lange: body first. Cannon-Bard: body and feeling together. Schachter: body plus label",
        "Lazarus and Zajonc argued over whether thought must come before feeling",
        "The amygdala's fast 'low road' from the thalamus supports emotion before full thought",
        "Emotional intelligence is a skill set, not the same as being emotional or kind",
      ]),
    ],
    example: {
      title: "A student before her viva",
      lines: [
        "Deepa, 22, in Thiruvananthapuram, feels her heart pound outside the viva room",
        "She thinks 'I am going to fail', and the pounding turns into dread",
        "Arousal plus a threatening label: the two factor view fits",
        "She reappraises: 'my body is getting ready; this is energy I can use'",
        "Same arousal, new label: she feels keyed up, not terrified, and answers well",
      ],
    },
    links: { moduleId: "motivation-emotion", related: ["theory-motivation", "theory-hormones-stress", "theory-brain-regions"] },
    source: SRC,
    keywords: ["James", "Lange", "Cannon", "Bard", "Schachter", "Singer", "Lazarus", "Zajonc", "Ekman", "Plutchik", "Gross", "reappraisal", "suppression", "Dutton and Aron", "amygdala", "LeDoux", "Goleman", "Salovey", "Mayer"],
  },
];
