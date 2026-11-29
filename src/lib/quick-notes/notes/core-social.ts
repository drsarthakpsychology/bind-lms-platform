import type { Source, Theory } from "../types";

/** Social psychology: attitudes, attribution, conformity and obedience, groups and prejudice, helping and aggression. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Quick Notes builder, against standard social psychology textbooks", checkedOn: "2026-11-29", clinician: "pending" };

const confusions = (points: string[]) => ({ title: "Common confusions", points });

export const CORE_SOCIAL: Theory[] = [
  {
    id: "theory-attitudes",
    type: "theory",
    title: "Attitudes, dissonance and persuasion",
    aka: ["Attitude", "ABC model", "Cognitive dissonance", "Festinger", "Elaboration likelihood model", "Central route", "Peripheral route", "Theory of planned behaviour", "Self-perception theory", "Foot in the door", "Door in the face", "LaPiere"],
    topic: "theory",
    oneLine: "Attitudes join feelings, actions and beliefs; we change them to match what we did, and we are persuaded by arguments or by cues.",
    who: "Festinger, Bem, Petty and Cacioppo, Ajzen, Hovland, LaPiere",
    coreIdea: "Attitudes predict behaviour only sometimes, and behaviour can change attitudes.",
    tables: [
      {
        title: "Key models",
        table: {
          head: ["Model", "Who", "Idea"],
          rows: [
            ["ABC", "Many authors", "Affect (feeling), behaviour (action tendency), cognition (belief)"],
            ["Cognitive dissonance", "Festinger", "Clashing beliefs and actions cause discomfort, so we change a belief"],
            ["Self-perception", "Bem", "We infer our attitudes by watching our own behaviour"],
            ["Elaboration likelihood", "Petty and Cacioppo", "Central route: weigh arguments. Peripheral route: follow cues such as fame"],
            ["Planned behaviour", "Ajzen", "Attitude, social norms and perceived control predict intention, then action"],
            ["Yale approach", "Hovland", "Who says what to whom: source, message and audience all matter"],
          ],
        },
      },
      {
        title: "Getting people to say yes",
        table: {
          head: ["Technique", "How it works"],
          rows: [
            ["Foot in the door", "A small request first makes a bigger one easier to accept"],
            ["Door in the face", "A large request refused makes a smaller one seem reasonable"],
            ["Low ball", "Agree to a deal, then the cost goes up; people stick with it"],
            ["Scarcity", "'Only two left' makes an item seem more valuable"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Insufficient justification", means: "A small reward for a dull act leads to liking it more: Festinger and Carlsmith's $1" },
      { term: "Effort justification", means: "We value what cost us effort, such as a tough initiation" },
      { term: "Post-decision dissonance", means: "After choosing, we play up the chosen option and play down the rejected" },
      { term: "Sleeper effect", means: "A message from a poor source can persuade more later, when the source is forgotten" },
      { term: "Inoculation", means: "Exposure to weak counterarguments builds resistance to later persuasion" },
      { term: "Implicit attitude", means: "An automatic evaluation, measured by tests such as the IAT" },
    ],
    inTheClinic: [
      "Motivational interviewing uses dissonance gently: the client voices the gap between goals and drinking",
      "Health messages work best on the central route when people care and have time to think",
      "Fear appeals need a clear, doable action, or people deny the threat",
      "Ask about attitudes towards medicine and therapy; low perceived control predicts dropping out",
    ],
    limits: [
      "LaPiere's 1930s study found hotels that served a Chinese couple later said they would refuse them",
      "Dissonance and self-perception both explain many findings; which applies depends on how strong the attitude is",
    ],
    more: [
      confusions([
        "In Festinger and Carlsmith, the $1 group, not the $20 group, rated the dull task as more enjoyable",
        "Foot in the door starts small; door in the face starts big",
        "Central and peripheral routes are not about intelligence but about motivation and ability to think",
        "Attitudes predict behaviour best when they are specific, strong and easily recalled",
      ]),
    ],
    example: {
      title: "A smoker who 'knows it is bad'",
      lines: [
        "Mr Singh, 45, in Ludhiana, says 'smoking is harmful, but my grandfather smoked till 90'",
        "Knowing smoking kills while smoking creates dissonance; the grandfather story reduces it",
        "Arguing harder may make him defend smoking more",
        "In counselling he lists his own reasons to quit: his daughter's asthma, his breathlessness",
        "Hearing his own words widens the gap he wants to close: dissonance used for change",
      ],
    },
    links: { moduleId: "social", related: ["theory-attribution", "therapy-mi", "theory-groups-prejudice"] },
    source: SRC,
    keywords: ["attitude", "Festinger", "Carlsmith", "dissonance", "Bem", "persuasion", "ELM", "Ajzen", "TPB", "Hovland", "foot in the door", "IAT", "LaPiere"],
  },
  {
    id: "theory-attribution",
    type: "theory",
    title: "Attribution: explaining why people act",
    aka: ["Attribution theory", "Heider", "Kelley covariation model", "Consensus", "Distinctiveness", "Consistency", "Weiner", "Fundamental attribution error", "Actor-observer bias", "Self-serving bias", "Just world belief", "Correspondent inference"],
    topic: "theory",
    oneLine: "We are naive scientists who explain behaviour by the person or the situation, and we lean on the person too often.",
    who: "Fritz Heider, Jones and Davis, Harold Kelley, Bernard Weiner, Lee Ross",
    coreIdea: "Internal (dispositional) or external (situational): which cause we choose shapes how we judge and act.",
    tables: [
      {
        title: "Kelley's covariation model",
        table: {
          head: ["Information", "Question", "Points to the person when"],
          rows: [
            ["Consensus", "Do others act this way too?", "Low: only this person does it"],
            ["Distinctiveness", "Does the person act this way only here?", "Low: they do it in many settings"],
            ["Consistency", "Does it happen every time?", "High: it happens again and again"],
          ],
        },
      },
      {
        title: "Weiner's three dimensions of success and failure",
        table: {
          head: ["Cause", "Locus", "Stability", "Controllability"],
          rows: [
            ["Ability", "Internal", "Stable", "Uncontrollable"],
            ["Effort", "Internal", "Unstable", "Controllable"],
            ["Task difficulty", "External", "Stable", "Uncontrollable"],
            ["Luck", "External", "Unstable", "Uncontrollable"],
          ],
        },
      },
      {
        title: "Biases",
        table: {
          head: ["Bias", "Example"],
          rows: [
            ["Fundamental attribution error", "Blaming a late colleague's laziness, not the traffic jam"],
            ["Actor-observer bias", "'I was late due to traffic; he was late because he is careless'"],
            ["Self-serving bias", "'I passed because I am smart; I failed because the paper was unfair'"],
            ["Just world belief", "Assuming victims must have done something to deserve it"],
            ["False consensus", "Believing most people share your opinions and habits"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Dispositional attribution", means: "Explaining behaviour by traits, effort or ability" },
      { term: "Situational attribution", means: "Explaining behaviour by circumstances, other people, luck" },
      { term: "Correspondent inference", means: "Jones and Davis: inferring a trait when an act is freely chosen and unusual" },
      { term: "Discounting", means: "Giving less weight to one cause when another plausible one is present" },
      { term: "Ultimate attribution error", means: "Pettigrew: the error applied to whole groups, feeding prejudice" },
    ],
    inTheClinic: [
      "Depressed patients often blame themselves for failures in internal, stable, global terms",
      "Families who see a patient's withdrawal as laziness show more criticism; explain the illness",
      "In couples work, partners blame traits ('you are selfish') instead of situations; reframe",
      "Clinicians can make the error too: a 'difficult patient' may be in a difficult situation",
    ],
    limits: [
      "The fundamental attribution error is weaker in many collectivist cultures, including parts of India",
      "Kelley's model assumes people gather a lot of information; in daily life they rarely do",
    ],
    more: [
      confusions([
        "Low consensus, low distinctiveness and high consistency point to the person",
        "High consensus, high distinctiveness and high consistency point to the situation or the target",
        "Actor-observer is about self versus others; self-serving is about success versus failure",
        "Effort is the cause teachers can work on: internal, unstable and controllable",
      ]),
    ],
    example: {
      title: "Why is Ravi always late to the clinic?",
      lines: [
        "Ravi, a junior intern in Ahmedabad, has been late every day this month (high consistency)",
        "No other intern is late (low consensus)",
        "His warden says he is late to hostel meals and lectures too (low distinctiveness)",
        "Kelley's pattern points to something about Ravi, not the clinic",
        "Before labelling him lazy, the supervisor asks: he turns out to be caring for his ill mother each morning",
      ],
    },
    links: { moduleId: "social", related: ["theory-attitudes", "theory-cognitive-learning", "theory-motivation"] },
    source: SRC,
    keywords: ["Heider", "Kelley", "Weiner", "Jones and Davis", "Ross", "internal", "external", "locus", "stability", "controllability", "covariation", "Pettigrew"],
  },
  {
    id: "theory-conformity-obedience",
    type: "theory",
    title: "Conformity, obedience and social roles",
    aka: ["Conformity", "Asch line study", "Sherif autokinetic effect", "Normative influence", "Informational influence", "Minority influence", "Moscovici", "Obedience", "Milgram", "Agentic state", "Stanford prison experiment", "Zimbardo", "Deindividuation"],
    topic: "theory",
    oneLine: "People go along with groups to be right or to be liked, obey authority more than they expect, and slip into the roles a setting gives them.",
    who: "Sherif, Asch, Moscovici, Milgram, Zimbardo, Kelman",
    coreIdea: "The situation is often stronger than personality in shaping what people do.",
    tables: [
      {
        title: "The classic studies",
        table: {
          head: ["Study", "Set-up", "Main finding"],
          rows: [
            ["Sherif, 1935", "A still light in a dark room seems to move; groups estimate how far", "Estimates converged on a group norm"],
            ["Asch, 1951", "Which line matches? Confederates give a clearly wrong answer", "About a third of answers conformed; three quarters conformed at least once"],
            ["Milgram, 1963", "'Teacher' told to shock a 'learner' for errors", "About 65 percent went to the top switch, labelled 450 volts"],
            ["Zimbardo, 1971", "Students randomly made guards or prisoners", "Guards grew cruel; stopped after six days of a planned two weeks"],
            ["Moscovici, 1969", "A consistent minority called blue slides green", "About 8 percent of answers swayed; consistency was the key"],
          ],
        },
      },
      {
        title: "What changes obedience and conformity",
        table: {
          head: ["Factor", "Effect"],
          rows: [
            ["One ally who disagrees", "Conformity in Asch fell sharply"],
            ["Answers written privately", "Conformity dropped"],
            ["Experimenter gave orders by phone", "Obedience fell to about a fifth"],
            ["Victim in the same room, or touch needed", "Obedience fell"],
            ["Run in a run-down office, not Yale", "Obedience fell, but less"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Normative influence", means: "Going along to be accepted, as in Asch" },
      { term: "Informational influence", means: "Going along because others may know better, as in Sherif" },
      { term: "Compliance, identification, internalisation", means: "Kelman's three depths of conformity, from public only to truly held" },
      { term: "Agentic state", means: "Milgram: seeing oneself as an agent of authority, not responsible" },
      { term: "Deindividuation", means: "Losing a sense of self in a crowd or uniform, which loosens restraint" },
      { term: "Conversion", means: "Minority influence: slower, private, deeper change" },
    ],
    inTheClinic: [
      "Ragging and peer pressure in hostels show normative influence; give students a safe ally",
      "Patients may obey a doctor's suggestion against their wishes; check real consent",
      "Staff in closed wards can drift into harsh roles; supervision and rotation help",
      "Group therapy uses group norms deliberately to support change",
    ],
    limits: [
      "Milgram and Zimbardo raised serious ethical problems: distress, deception, weak right to withdraw",
      "Zimbardo's guards were coached; recent reviews question how 'natural' their cruelty was",
      "Asch's rates were lower in later Western replications and higher in some collectivist samples",
    ],
    more: [
      confusions([
        "Conformity is to peers with no order given; obedience is to an authority who gives orders",
        "Sherif's task was ambiguous (informational); Asch's was clear (normative)",
        "Milgram's 65 percent was for the main Yale version; it changed widely across variations",
        "Minority influence works by consistency and leads to private change, majority by numbers",
      ]),
    ],
    example: {
      title: "A first year who joined the ragging",
      lines: [
        "Akash, 18, in a Jaipur hostel, joined seniors in ragging juniors though he thought it wrong",
        "He feared being left out by his batch: normative influence",
        "The seniors' orders, from people with power over him, added obedience",
        "At night, in a group, he felt 'it wasn't really me': deindividuation",
        "The anti-ragging committee and one friend who refused gave him an ally to stop",
      ],
    },
    links: { moduleId: "social", related: ["theory-groups-prejudice", "theory-prosocial-aggression"] },
    source: SRC,
    keywords: ["Asch", "Sherif", "Milgram", "Zimbardo", "Moscovici", "Kelman", "Yale", "autokinetic", "obedience", "conformity", "minority", "ragging", "Stanford"],
  },
  {
    id: "theory-groups-prejudice",
    type: "theory",
    title: "Groups, prejudice and how to reduce it",
    aka: ["Social facilitation", "Social loafing", "Groupthink", "Group polarisation", "Risky shift", "Prejudice", "Stereotype", "Discrimination", "Social identity theory", "Realistic conflict theory", "Robbers Cave", "Contact hypothesis", "Minimal group paradigm", "Stereotype threat"],
    topic: "theory",
    oneLine: "Groups change how well we work and what we decide; dividing people into us and them breeds prejudice, and the right contact can heal it.",
    who: "Triplett, Zajonc, Latane, Janis, Tajfel and Turner, Sherif, Allport",
    coreIdea: "Belonging to a group raises self-esteem, which tempts us to favour our own and look down on others.",
    tables: [
      {
        title: "Groups at work",
        table: {
          head: ["Effect", "What happens", "Example"],
          rows: [
            ["Social facilitation", "Others watching help easy tasks, hurt hard ones", "A practised singer improves on stage; a beginner falters"],
            ["Social loafing", "Less effort when one's own share cannot be seen", "One member does the group project"],
            ["Group polarisation", "Discussion pushes views further in the way they leaned", "Like-minded WhatsApp groups grow more extreme"],
            ["Groupthink", "A close, high-pressure group stops questioning", "Janis: the Bay of Pigs invasion"],
          ],
        },
      },
      {
        title: "Why prejudice arises",
        table: {
          head: ["Theory", "Who", "Cause"],
          rows: [
            ["Authoritarian personality", "Adorno", "Harsh upbringing gives rigid, obedient people who scapegoat"],
            ["Realistic conflict", "Sherif (Robbers Cave)", "Competing for scarce resources"],
            ["Social identity", "Tajfel and Turner", "Even trivial groups favour their own (minimal groups)"],
            ["Scapegoating", "Frustration aggression view", "Frustration turned on a weaker group"],
          ],
        },
      },
      {
        title: "Reducing prejudice",
        table: {
          head: ["Method", "Key point"],
          rows: [
            ["Contact hypothesis", "Allport: equal status, shared goals, cooperation, support from authority"],
            ["Superordinate goals", "Sherif: tasks both groups need, like fixing the camp's water"],
            ["Jigsaw classroom", "Aronson: each child holds one piece of the lesson"],
            ["Recategorisation", "A common identity: 'we are all students of this college'"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Stereotype, prejudice, discrimination", means: "Belief about a group, feeling towards it, and action against it" },
      { term: "In-group favouritism", means: "Favouring one's own group, even with no gain to oneself" },
      { term: "Out-group homogeneity", means: "'They are all alike; we are all different'" },
      { term: "Stereotype threat", means: "Fear of confirming a stereotype lowers test performance" },
      { term: "Risky shift", means: "Early finding that groups take bigger risks; now seen as polarisation" },
    ],
    inTheClinic: [
      "Caste, religion and region based prejudice can be part of a client's distress; ask with care",
      "Stigma towards mental illness follows the same rules; contact with people in recovery reduces it",
      "Team meetings risk groupthink; invite a devil's advocate before key decisions",
      "Name social loafing in group tasks; give each member a visible role",
    ],
    limits: [
      "Contact alone can worsen prejudice when status is unequal or the meeting is hostile",
      "Robbers Cave involved only boys at a camp; how far it generalises is debated",
    ],
    more: [
      confusions([
        "Polarisation makes the group more extreme in its first direction, not always riskier",
        "Social facilitation is Zajonc's arousal account; social loafing is about hidden effort",
        "Minimal groups (Tajfel) need no conflict at all; Sherif's groups needed competition",
        "Discrimination is behaviour; one can be prejudiced without acting on it",
      ]),
    ],
    example: {
      title: "A hostel split by region",
      lines: [
        "In a Delhi university hostel, students from two states sit apart and mock each other",
        "Cricket matches between the two wings sharpen the rivalry: realistic conflict",
        "The warden forms mixed teams for the college fest, which needs everyone's work",
        "Equal roles, a shared goal and the warden's support meet Allport's conditions",
        "By the fest, friendships cross the wings: a superordinate goal and a shared identity",
      ],
    },
    links: { moduleId: "social", related: ["theory-conformity-obedience", "theory-attitudes", "theory-attribution"] },
    source: SRC,
    keywords: ["Triplett", "Zajonc", "Latane", "Ringelmann", "Janis", "Tajfel", "Turner", "Sherif", "Allport", "Aronson", "jigsaw", "caste", "stigma", "stereotype threat", "Steele"],
  },
  {
    id: "theory-prosocial-aggression",
    type: "theory",
    title: "Helping and aggression",
    aka: ["Prosocial behaviour", "Altruism", "Bystander effect", "Diffusion of responsibility", "Latane and Darley", "Kitty Genovese", "Empathy-altruism hypothesis", "Batson", "Aggression", "Frustration-aggression hypothesis", "Bobo doll", "Weapons effect", "General aggression model"],
    topic: "theory",
    oneLine: "Whether we help depends a lot on who else is there; whether we hit out depends on frustration, learning, arousal and cues in the room.",
    who: "Latane and Darley, Batson, Piliavin, Dollard and Miller, Berkowitz, Bandura",
    coreIdea: "Both helping and harming are strongly shaped by the situation, not only by kind or cruel people.",
    tables: [
      {
        title: "Latane and Darley's five steps to helping",
        table: {
          head: ["Step", "Can fail when"],
          rows: [
            ["Notice the event", "In a hurry or distracted"],
            ["See it as an emergency", "Others look calm (pluralistic ignorance)"],
            ["Take responsibility", "Many people present (diffusion of responsibility)"],
            ["Know how to help", "No skills, such as first aid"],
            ["Decide to help", "Costs seem too high"],
          ],
        },
      },
      {
        title: "Why people help",
        table: {
          head: ["View", "Who", "Claim"],
          rows: [
            ["Kin selection", "Evolutionary", "We help relatives who share our genes"],
            ["Reciprocal altruism", "Trivers", "We help those who may help us back"],
            ["Empathy-altruism", "Batson", "Feeling for the person can lead to selfless help"],
            ["Arousal cost reward", "Piliavin", "We help to ease our own distress if the cost is low"],
            ["Negative state relief", "Cialdini", "Helping lifts our own low mood"],
          ],
        },
      },
      {
        title: "Why people hurt",
        table: {
          head: ["View", "Who", "Claim"],
          rows: [
            ["Instinct", "Freud, Lorenz", "Aggressive energy builds and must come out"],
            ["Frustration-aggression", "Dollard and Miller", "Blocked goals lead to aggression"],
            ["Cue arousal and weapons effect", "Berkowitz", "Frustration plus cues such as guns raise aggression"],
            ["Social learning", "Bandura", "Aggression is copied from models, as with the Bobo doll"],
            ["General aggression model", "Anderson and Bushman", "Person and situation shape thoughts, feelings and arousal"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Bystander effect", means: "The more people present, the less likely any one helps" },
      { term: "Pluralistic ignorance", means: "Each person reads others' calm as a sign nothing is wrong" },
      { term: "Hostile aggression", means: "Aimed at hurting, driven by anger" },
      { term: "Instrumental aggression", means: "Harm used as a means to another goal, such as robbery" },
      { term: "Catharsis", means: "Belief that venting reduces anger; research finds venting often raises it" },
      { term: "Good Samaritan study", means: "Seminary students in a hurry rarely stopped for a man in distress" },
    ],
    inTheClinic: [
      "In a crowded casualty, point to one person: 'you, call the nurse', to beat diffusion",
      "India's Good Samaritan rules protect people who help road accident victims",
      "Anger management builds noticing triggers and slowing arousal, not punching pillows",
      "Ask about exposure to violence at home; modelling is a strong route to aggression",
    ],
    limits: [
      "The story that 38 people watched Kitty Genovese and did nothing was later shown to be exaggerated",
      "Lab measures of aggression, such as noise blasts, may not reflect real violence",
    ],
    more: [
      confusions([
        "Diffusion of responsibility is about who acts; pluralistic ignorance is about whether it is an emergency",
        "Batson says true altruism exists; Cialdini's view says helping often lifts our own mood",
        "Frustration-aggression was later softened: frustration makes aggression more likely, not certain",
        "Venting anger is catharsis; evidence does not support it as a way to calm down",
      ]),
    ],
    example: {
      title: "An accident on a busy road",
      lines: [
        "A biker falls on a Mumbai flyover; dozens of people pass and slow down but no one stops",
        "Each assumes someone else has called for help: diffusion of responsibility",
        "Others' calm faces suggest it may not be serious: pluralistic ignorance",
        "A student points to one man: 'Uncle, please call 108', and kneels to check the biker",
        "Once one person helps and gives clear roles, others join",
      ],
    },
    links: { moduleId: "social", related: ["theory-conformity-obedience", "theory-cognitive-learning", "theory-emotion"] },
    source: SRC,
    keywords: ["bystander", "Latane", "Darley", "Genovese", "Batson", "Piliavin", "Cialdini", "altruism", "empathy", "aggression", "Berkowitz", "Dollard", "Bobo doll", "catharsis", "Good Samaritan"],
  },
];
