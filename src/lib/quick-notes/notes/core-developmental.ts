import type { Source, Theory } from "../types";

/** Developmental psychology: Piaget and Vygotsky, attachment, Erikson and Kohlberg in depth, adolescence and ageing. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Quick Notes builder, against standard developmental psychology textbooks", checkedOn: "2026-11-29", clinician: "pending" };

const confusions = (points: string[]) => ({ title: "Common confusions", points });

export const CORE_DEVELOPMENTAL: Theory[] = [
  {
    id: "theory-piaget-vygotsky",
    type: "theory",
    title: "Piaget and Vygotsky: how thinking grows",
    aka: ["Piaget", "Vygotsky", "Schema", "Assimilation", "Accommodation", "Equilibration", "Zone of proximal development", "ZPD", "Scaffolding", "Private speech", "Conservation", "Egocentrism", "Object permanence"],
    topic: "child",
    oneLine: "Piaget's child builds knowledge alone, stage by stage; Vygotsky's child learns with others, just beyond what they can do alone.",
    who: "Jean Piaget (Swiss), Lev Vygotsky (Russian); scaffolding named by Wood, Bruner and Ross",
    coreIdea: "Piaget: development leads learning. Vygotsky: learning with help leads development.",
    tables: [
      {
        title: "Piaget's four stages",
        table: {
          head: ["Stage", "Age (about)", "Can do", "Cannot yet"],
          rows: [
            ["Sensorimotor", "0 to 2", "Learns by senses and action; object permanence by about 8 to 12 months", "Hold ideas in mind as symbols at first"],
            ["Preoperational", "2 to 7", "Symbols, pretend play, language grows fast", "Conserve; see others' view; reverse an action"],
            ["Concrete operational", "7 to 11", "Conservation, classification, seriation", "Reason about the abstract or hypothetical"],
            ["Formal operational", "11 on", "Abstract, 'what if' and systematic reasoning", "Not everyone reaches it in every area"],
          ],
        },
      },
      {
        title: "Piaget and Vygotsky side by side",
        table: {
          head: ["", "Piaget", "Vygotsky"],
          rows: [
            ["Child as", "A lone scientist", "An apprentice"],
            ["Drives growth", "Maturation and discovery", "Social interaction and culture"],
            ["Language", "Reflects thought; egocentric speech fades", "Shapes thought; private speech turns inward"],
            ["Teaching", "Wait for readiness, let them discover", "Teach in the ZPD with support"],
            ["Stages", "Fixed, universal stages", "No fixed stages; varies by culture"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Schema", means: "An organised pattern of thought or action, such as 'things to suck'" },
      { term: "Assimilation", means: "Fitting new experience into an existing schema: calling a cow 'dog'" },
      { term: "Accommodation", means: "Changing the schema to fit: learning cows are not dogs" },
      { term: "Equilibration", means: "The drive to resolve mismatch between schemas and the world" },
      { term: "Zone of proximal development", means: "What a child can do with help but not yet alone" },
      { term: "Scaffolding", means: "Support that is cut back as the child gains skill" },
      { term: "More knowledgeable other", means: "Anyone with more skill: a parent, teacher, elder sibling" },
    ],
    inTheClinic: [
      "Explain illness to a 5-year-old in concrete terms; abstract reasons will not land",
      "Young children may think illness is a punishment for being naughty: preoperational logic",
      "Special educators scaffold: model, then guide, then fade support",
      "In assessment, a child who succeeds with hints shows learning potential (dynamic assessment)",
    ],
    limits: [
      "Piaget underrated young children: with simpler tasks, infants show object knowledge earlier",
      "Vygotsky's ideas are broad and harder to test; he died at 37 before finishing them",
      "Formal operations depend on schooling; many adults use them only in familiar areas",
    ],
    more: [
      confusions([
        "Egocentrism in Piaget means not taking another's view, not selfishness",
        "Private speech is Vygotsky's sign of self guidance; Piaget saw egocentric speech as immature",
        "Scaffolding is not Vygotsky's own word; it was coined later to describe teaching in the ZPD",
        "The three mountains task tests egocentrism; the beakers task tests conservation",
      ]),
    ],
    example: {
      title: "Teaching fractions in a Class 4 classroom",
      lines: [
        "Meena, 9, in Lucknow, cannot add 1/2 and 1/4 on paper but loves cutting rotis",
        "Concrete operational: she reasons best with real objects in front of her",
        "Her teacher cuts a roti into halves and quarters and asks how many quarters make a half",
        "With hints she gets it: this task sits in her zone of proximal development",
        "Next week the teacher uses drawings, then numbers only, fading the support",
      ],
    },
    links: { moduleId: "lifespan", summaryId: "child", related: ["theory-development", "theory-attachment", "theory-language-thinking"] },
    source: SRC,
    keywords: ["sensorimotor", "preoperational", "concrete operational", "formal operational", "animism", "centration", "reversibility", "seriation", "three mountains", "beakers", "Bruner", "dynamic assessment"],
  },
  {
    id: "theory-attachment",
    type: "theory",
    title: "Attachment: Bowlby, Ainsworth and beyond",
    aka: ["Attachment theory", "Bowlby", "Ainsworth", "Strange situation", "Secure base", "Internal working model", "Monotropy", "Harlow", "Imprinting", "Lorenz", "Maternal deprivation", "Adult attachment"],
    topic: "child",
    oneLine: "Infants are built to bond with carers; how sensitive that care is shapes a lasting model of self and others.",
    who: "John Bowlby, Mary Ainsworth, Harry Harlow, Konrad Lorenz, Mary Main, Hazan and Shaver",
    coreIdea: "A secure base lets a child explore; the pattern of care becomes an internal working model.",
    tables: [
      {
        title: "Bowlby's phases",
        table: {
          head: ["Phase", "Age (about)", "What happens"],
          rows: [
            ["Pre-attachment", "Birth to 6 weeks", "Signals such as crying and smiling draw any adult"],
            ["Attachment in the making", "6 weeks to 6 to 8 months", "Prefers familiar carers, accepts strangers"],
            ["Clear cut attachment", "6 to 8 months to 18 to 24 months", "Separation protest and stranger anxiety"],
            ["Reciprocal relationship", "From about 2 years", "Understands carer's comings and goings"],
          ],
        },
      },
      {
        title: "Classic animal studies",
        table: {
          head: ["Study", "Finding"],
          rows: [
            ["Lorenz's goslings", "Imprinting on the first moving object, in a critical period"],
            ["Harlow's monkeys", "Clung to a soft cloth mother over a wire one that gave milk"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Secure base", means: "The carer as a safe place to explore from and return to" },
      { term: "Internal working model", means: "Inner expectations about whether others will be there and whether one is worthy" },
      { term: "Sensitive responsiveness", means: "Ainsworth: noticing and answering the baby's signals promptly and rightly" },
      { term: "Monotropy", means: "Bowlby: one main attachment figure; later work shows several bonds" },
      { term: "Stranger anxiety", means: "Wariness of strangers from about 8 months" },
      { term: "Earned security", means: "Adults who had insecure childhoods but became secure through later relationships" },
    ],
    inTheClinic: [
      "In joint families, infants often attach to grandparents and aunts as well; ask about all carers",
      "Children in orphanages with many changing carers are at risk of disinhibited social engagement",
      "Adult attachment styles shape couple conflicts and the therapy relationship itself",
      "Parenting programmes that boost sensitivity, such as video feedback, can raise security",
    ],
    limits: [
      "The Strange Situation was built in the United States; rates of styles differ by culture",
      "Temperament also shapes infant behaviour; not all differences come from care",
      "Early attachment predicts later life only modestly; later relationships matter too",
    ],
    more: [
      confusions([
        "Harlow's study showed comfort mattered more than food, against the 'cupboard love' view",
        "Disorganised attachment was added by Main and Solomon, not by Ainsworth",
        "Attachment disorder is a diagnosis after neglect; insecure attachment is not a disorder",
        "Imprinting is in birds with a critical period; human attachment has a softer sensitive period",
      ]),
    ],
    example: {
      title: "A toddler at a new creche",
      lines: [
        "Aarav, 2, in Gurugram, cries when his mother leaves the creche and settles slowly",
        "When she returns he runs to her, calms within a minute, then goes back to play",
        "Upset at separation, comforted at reunion, then exploring: a secure pattern",
        "The creche asks his mother to stay for short visits first and leave a familiar toy",
        "His father and grandmother also drop him some days, so he has several secure bases",
      ],
    },
    links: { moduleId: "lifespan", summaryId: "child", related: ["theory-learning", "theory-piaget-vygotsky", "theory-erikson-kohlberg"] },
    source: SRC,
    keywords: ["Bowlby", "Ainsworth", "Harlow", "Lorenz", "Rutter", "secure", "avoidant", "resistant", "ambivalent", "disorganised", "deprivation", "privation", "Romanian orphans", "AAI"],
  },
  {
    id: "theory-erikson-kohlberg",
    type: "theory",
    title: "Identity and morals: Erikson, Marcia, Kohlberg and Gilligan",
    aka: ["Erikson psychosocial stages", "Identity crisis", "Marcia identity status", "Identity achievement", "Foreclosure", "Moratorium", "Identity diffusion", "Kohlberg moral stages", "Heinz dilemma", "Gilligan ethics of care", "Piaget moral development"],
    topic: "child",
    oneLine: "Erikson sees a social crisis at each life stage; Kohlberg sees moral reasoning climb from self interest to principles.",
    who: "Erik Erikson, James Marcia, Jean Piaget, Lawrence Kohlberg, Carol Gilligan",
    coreIdea: "Both are stage theories: what matters is the reasoning or task of each stage, not the age.",
    tables: [
      {
        title: "Marcia's identity statuses",
        table: {
          head: ["Status", "Explored options?", "Committed?", "Example"],
          rows: [
            ["Achievement", "Yes", "Yes", "Chose psychology after trying science and talking to people"],
            ["Moratorium", "Yes, now", "Not yet", "Still trying out careers and beliefs"],
            ["Foreclosure", "No", "Yes", "Became an engineer because the family decided"],
            ["Diffusion", "No", "No", "Drifting, not thinking about it"],
          ],
        },
      },
      {
        title: "Kohlberg's six stages",
        table: {
          head: ["Level", "Stage", "Answer to the Heinz dilemma sounds like"],
          rows: [
            ["Preconventional", "1 Punishment and obedience", "'He should not steal, he will go to jail'"],
            ["Preconventional", "2 Self interest", "'He should, his wife will cook for him later'"],
            ["Conventional", "3 Good boy, good girl", "'A good husband would do it'"],
            ["Conventional", "4 Law and order", "'Laws keep society together, so no'"],
            ["Postconventional", "5 Social contract", "'Life matters more than property; laws should allow for this'"],
            ["Postconventional", "6 Universal principles", "'Saving a life is a duty, whatever the law'"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Psychosocial crisis", means: "A turning point between two outcomes, such as trust or mistrust" },
      { term: "Virtue", means: "The strength gained when a crisis goes well: hope, will, purpose, competence" },
      { term: "Heteronomous morality", means: "Piaget: under about 10, rules are fixed and judged by consequences" },
      { term: "Autonomous morality", means: "Piaget: older children judge by intentions and see rules as agreements" },
      { term: "Ethics of care", means: "Gilligan: morality as responsibility and relationships, not only justice" },
      { term: "Moral dilemma", means: "A story where two values clash, used to study reasoning, not the answer" },
    ],
    inTheClinic: [
      "Many Indian young adults are in foreclosure on career choice; explore without blaming the family",
      "Teenagers' identity questions are normal; distress, self-harm and impairment are not",
      "Older adults reviewing their life (integrity or despair) benefit from reminiscence work",
      "In conduct problems, moral reasoning may lag; programmes build perspective taking",
    ],
    limits: [
      "Kohlberg scored the reasoning, not the action; people may reason well and act badly",
      "Stage 6 was so rare that later scoring dropped it",
      "Erikson's stages fit Western, male, middle class lives better than many others",
    ],
    more: [
      confusions([
        "The answer to the Heinz dilemma does not place a stage; the reason given does",
        "Moratorium is a healthy searching stage, not a failure",
        "Gilligan said women were scored lower because the scheme valued justice over care",
        "Piaget's moral stages are two; Kohlberg built on them to make six",
      ]),
    ],
    example: {
      title: "A first year student who wants to switch courses",
      lines: [
        "Neel, 18, in Kota, is in engineering because 'everyone in my family is an engineer'",
        "He has never tried anything else and now feels empty and anxious in class",
        "Committed without exploring: foreclosure, now cracking into moratorium",
        "The counsellor helps him explore interests through short courses and talks",
        "He and his parents meet together to discuss a plan, rather than a sudden drop out",
      ],
    },
    links: { moduleId: "lifespan", summaryId: "child", related: ["theory-development", "theory-adolescence-ageing", "theory-attachment"] },
    source: SRC,
    keywords: ["Erikson", "trust", "autonomy", "initiative", "industry", "identity", "intimacy", "generativity", "integrity", "Marcia", "Heinz", "Kohlberg", "Gilligan", "justice", "care"],
  },
  {
    id: "theory-adolescence-ageing",
    type: "theory",
    title: "Adolescence, adulthood and ageing",
    aka: ["Adolescence", "Puberty", "Imaginary audience", "Personal fable", "Emerging adulthood", "Midlife", "Ageing", "Disengagement theory", "Activity theory", "Selective optimisation with compensation", "Socioemotional selectivity", "Ashrama", "Death and dying", "Kubler-Ross"],
    topic: "older",
    oneLine: "Each phase after childhood has its own tasks: identity and risk in the teens, roles in adulthood, adapting and finding meaning in old age.",
    who: "G. Stanley Hall, David Elkind, Jeffrey Arnett, Daniel Levinson, Paul and Margret Baltes, Laura Carstensen, Elisabeth Kubler-Ross",
    coreIdea: "Development is lifelong: gains and losses happen at every age.",
    tables: [
      {
        title: "Adolescence",
        table: {
          head: ["Idea", "Who", "Meaning"],
          rows: [
            ["Storm and stress", "G. Stanley Hall", "Teen years as a time of turmoil; true for some, not all"],
            ["Imaginary audience", "Elkind", "Feeling that everyone is watching and judging you"],
            ["Personal fable", "Elkind", "Feeling unique and immune: 'it won't happen to me'"],
            ["Brain timing", "Imaging research", "Reward systems mature before prefrontal control, so risk taking peaks"],
            ["Emerging adulthood", "Arnett", "18 to the late 20s: exploring, unsettled, 'in between'"],
          ],
        },
      },
      {
        title: "Ageing well: competing views",
        table: {
          head: ["Theory", "Who", "Claim"],
          rows: [
            ["Disengagement", "Cumming and Henry", "Withdrawing from roles is natural and mutual"],
            ["Activity", "Havighurst", "Staying active and involved keeps people satisfied"],
            ["Continuity", "Atchley", "People keep their earlier habits and ways of coping"],
            ["Selection, optimisation, compensation", "Baltes and Baltes", "Choose fewer goals, put effort into them, use aids for losses"],
            ["Socioemotional selectivity", "Carstensen", "With less time ahead, people choose close, meaningful ties"],
          ],
        },
      },
      {
        title: "The four ashramas (Indian life stages)",
        table: {
          head: ["Stage", "Task"],
          rows: [
            ["Brahmacharya", "Student life: learning and discipline"],
            ["Grihastha", "Householder: family, work, duties"],
            ["Vanaprastha", "Gradual withdrawal, guiding the next generation"],
            ["Sannyasa", "Renunciation and spiritual focus"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Fluid and crystallised change", means: "Speed and new problem solving fall; knowledge and vocabulary hold or rise" },
      { term: "Sandwich generation", means: "Midlife adults caring for both children and ageing parents" },
      { term: "Empty nest", means: "Parents' adjustment when grown children leave home" },
      { term: "Kubler-Ross stages", means: "Denial, anger, bargaining, depression, acceptance; not a fixed order" },
      { term: "Successful ageing", means: "Rowe and Kahn: low disease, high function, active engagement" },
    ],
    inTheClinic: [
      "Teen risk taking rises with friends watching; plan safety with peers in mind",
      "Late life depression often shows as body complaints and poor memory; screen for it",
      "Many Indian elders live with family but may still feel lonely; ask about it directly",
      "Grief does not follow fixed stages; do not push a person to 'accept' on a timetable",
    ],
    limits: [
      "Storm and stress is overstated; most teenagers keep good ties with parents",
      "Emerging adulthood fits societies with long education and late marriage, less so others",
      "Kubler-Ross's stages came from dying patients and were never meant as a strict sequence",
    ],
    more: [
      confusions([
        "Disengagement says withdrawal is natural; activity says staying engaged is best. They oppose",
        "The imaginary audience is about being watched; the personal fable is about being special",
        "Socioemotional selectivity explains why older people have smaller but happier networks",
        "Vanaprastha is withdrawal from household duties, not from all relationships",
      ]),
    ],
    example: {
      title: "A retired teacher who stopped going out",
      lines: [
        "Mr Iyer, 68, in Chennai, retired last year and now sits at home, says he is 'useless'",
        "He sleeps poorly, has lost interest in music and his memory 'feels weak'",
        "Screen for depression first: it can look like ageing or early dementia",
        "Using selection, optimisation and compensation, he picks two roles he values",
        "He tutors two children twice a week and joins a bhajan group; mood is reviewed in a month",
      ],
    },
    links: { moduleId: "lifespan", related: ["theory-erikson-kohlberg", "compare-delirium-dementia-depression", "compare-grief"] },
    source: SRC,
    keywords: ["puberty", "Elkind", "Arnett", "Levinson", "midlife crisis", "retirement", "Baltes", "SOC", "Carstensen", "Cumming", "Havighurst", "ashrama", "grief", "dying", "Kubler-Ross"],
  },
];
