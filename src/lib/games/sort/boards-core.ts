import { exams } from "../tags";
import type { SortBoard, SortGroup, SortItem } from "./boards";

/**
 * Sort boards for the core fields (biological, cognitive, developmental,
 * social, personality, motivation and emotion, history, Indian psychology).
 * These sort ideas, not disorders: each group has a plain label and `dx` is
 * only a key on its board. Tile ids use their own prefix ("cr") so no other
 * set's ids move. Server code only: the answers are here.
 */

let n = 0;
const it = (text: string, why: string): SortItem => ({ id: `cr${(++n).toString(36)}`, text, why });
const g = (dx: string, label: string, items: [SortItem, SortItem, SortItem, SortItem]): SortGroup => ({ dx, label, items, threshold: null });

export const BOARDS_CORE: SortBoard[] = [
  // Biological psychology
  {
    id: "sb-core-01",
    title: "Which lobe?",
    topic: "neuroscience",
    difficulty: 1,
    module: "brain",
    objective: "Match brain areas and the effects of damage to the frontal, temporal, parietal and occipital lobes.",
    exams: exams("basic"),
    groups: [
      g("lobe-frontal", "Frontal lobe", [it("Broca's area for producing speech", "Broca's area sits in the left inferior frontal gyrus."), it("Primary motor cortex in the precentral gyrus", "The motor strip lies just in front of the central sulcus, in the frontal lobe."), it("Planning, judgement and holding a goal in mind", "These executive jobs belong to the prefrontal cortex."), it("Phineas Gage's change in personality", "The iron rod passed through his frontal lobes.")]),
      g("lobe-temporal", "Temporal lobe", [it("Primary auditory cortex in Heschl's gyrus", "Hearing is first processed on the upper surface of the temporal lobe."), it("Wernicke's area for understanding speech", "Wernicke's area is in the back of the left superior temporal gyrus."), it("Hippocampus, which forms new memories", "The hippocampus lies in the medial temporal lobe."), it("Amygdala, which flags threat and fear", "The amygdala sits deep in the front of the temporal lobe.")]),
      g("lobe-parietal", "Parietal lobe", [it("Primary somatosensory cortex for touch", "The postcentral gyrus, just behind the central sulcus, is parietal."), it("Ignoring the left side of space after a stroke", "Neglect follows damage to the right parietal lobe."), it("The 'where' stream for location and reaching", "The dorsal visual stream runs from the occipital to the parietal lobe."), it("Trouble with sums, writing and naming fingers", "Gerstmann's signs come from the dominant angular gyrus, which is parietal.")]),
      g("lobe-occipital", "Occipital lobe", [it("Primary visual cortex around the calcarine sulcus", "Area 17, the first stop for vision, lines the calcarine sulcus."), it("Cortical blindness when both sides are damaged", "Loss of both visual cortices removes sight though the eyes work."), it("Loss of the opposite half of the visual field", "One occipital lobe sees the opposite half of space."), it("Seizures that bring flashes and simple shapes", "Occipital seizures cause simple visual hallucinations.")]),
    ],
    thresholds: null,
    refs: ["Standard neuroanatomy: lobes, Brodmann areas, lesion effects"],
  },
  {
    id: "sb-core-02",
    title: "Which messenger?",
    topic: "neuroscience",
    difficulty: 2,
    module: "brain",
    objective: "Link dopamine, serotonin, acetylcholine and GABA to where they are made, what they do and the medicines that act on them.",
    exams: exams("all"),
    groups: [
      g("nt-dopamine", "Dopamine", [it("Made in the substantia nigra and the VTA", "Both are midbrain dopamine centres."), it("Its loss in the striatum causes Parkinson's", "Parkinson's follows the death of nigrostriatal dopamine neurons."), it("Reward signal along the mesolimbic path", "The mesolimbic path runs to the nucleus accumbens."), it("Keeps prolactin release in check", "Tuberoinfundibular dopamine holds back prolactin.")]),
      g("nt-serotonin", "Serotonin", [it("Made in the raphe nuclei of the brainstem", "Serotonin neurons cluster in the raphe nuclei."), it("Built from the amino acid tryptophan", "Tryptophan is its precursor."), it("SSRIs block its reuptake", "Selective serotonin reuptake inhibitors keep it in the synapse."), it("Turned into melatonin in the pineal gland", "The pineal gland makes melatonin from serotonin.")]),
      g("nt-ach", "Acetylcholine", [it("Released where nerves meet muscles", "Acetylcholine is the transmitter at the neuromuscular junction."), it("Made in the nucleus basalis of Meynert", "This basal forebrain centre supplies the cortex."), it("Lost early in Alzheimer's disease", "Cholinergic loss is an early change, hence donepezil."), it("Broken down by cholinesterase", "Cholinesterase ends its action in the synapse.")]),
      g("nt-gaba", "GABA", [it("The main inhibitory messenger of the brain", "GABA is the brain's main brake."), it("Benzodiazepines boost its A receptor", "They make the GABA-A channel open more often."), it("Made from glutamate", "Glutamate decarboxylase turns glutamate into GABA."), it("Opens chloride channels to quiet a neuron", "Chloride entry makes the inside more negative.")]),
    ],
    thresholds: null,
    refs: ["Standard neurochemistry: synthesis sites, precursors, receptor actions"],
  },
  {
    id: "sb-core-03",
    title: "Which sleep stage?",
    topic: "neuroscience",
    difficulty: 2,
    module: "brain",
    objective: "Place EEG signs, events and patterns of the night in N1, N2, N3 or REM sleep.",
    exams: exams("all"),
    groups: [
      g("sleep-n1", "N1", [it("Theta waves as you drift off", "Theta replaces alpha at sleep onset."), it("Sudden hypnic jerks", "These muscle twitches happen as sleep begins."), it("Lightest sleep, the easiest to wake from", "N1 is the transition into sleep."), it("Only about 5 percent of the night", "N1 is short, a few minutes at each onset.")]),
      g("sleep-n2", "N2", [it("Sleep spindles from the thalamus", "Spindles are the sign of N2."), it("K complexes on the EEG", "K complexes are large single waves of N2."), it("About half of an adult's sleep", "N2 takes up the largest share of the night."), it("Reached straight after N1 as sleep deepens", "Each cycle passes from N1 into N2 before deep sleep.")]),
      g("sleep-n3", "N3", [it("Large, slow delta waves", "Delta waves define slow wave sleep."), it("Sleepwalking and night terrors begin here", "Both are arousal problems from deep NREM sleep."), it("Most growth hormone is released", "The biggest growth hormone pulse comes in early slow wave sleep."), it("Mostly in the first half of the night", "Deep sleep falls off as the night goes on.")]),
      g("sleep-rem", "REM", [it("Long, vivid, story-like dreams", "REM dreams are the most vivid and best recalled."), it("Body muscles paralysed, eyes still move", "Muscle atonia stops us acting out dreams."), it("Longer periods towards morning", "REM periods lengthen through the night."), it("EEG looks awake: paradoxical sleep", "Fast, low waves look like waking.")]),
    ],
    thresholds: null,
    refs: ["AASM sleep staging; standard sleep physiology"],
  },
  // Cognitive psychology
  {
    id: "sb-core-04",
    title: "Which memory system?",
    topic: "memory",
    difficulty: 1,
    module: "learning-memory",
    objective: "Sort everyday memories into episodic, semantic, procedural and priming.",
    exams: exams("basic"),
    groups: [
      g("mem-episodic", "Episodic", [it("Remembering your cousin's wedding in Jaipur", "A personal event tied to a time and place is episodic."), it("Recalling what you ate for breakfast today", "A dated personal experience is episodic."), it("Tulving's 'mental time travel'", "Tulving described episodic memory as reliving the past."), it("Picturing where you sat in your board exam", "Reliving the scene of a past event is episodic.")]),
      g("mem-semantic", "Semantic", [it("Knowing that Delhi is India's capital", "A general fact with no memory of learning it is semantic."), it("Knowing what the word 'empathy' means", "Word meanings are part of semantic memory."), it("Facts without any memory of when you learnt them", "Semantic memory is cut loose from its source."), it("Lost first in semantic dementia", "This form of frontotemporal dementia erodes word and object knowledge.")]),
      g("mem-procedural", "Procedural", [it("Riding a bicycle years after you last rode", "Motor skills last well and are procedural."), it("Typing without looking at the keys", "A practised skill run without conscious recall is procedural."), it("H.M. got better at mirror drawing", "He improved without remembering the practice."), it("Depends on the basal ganglia and cerebellum", "Skill learning relies on these motor structures.")]),
      g("mem-priming", "Priming", [it("Completing 'tab' as 'table' after seeing it earlier", "Earlier exposure biases stem completion without awareness."), it("Seeing 'doctor' speeds up reading 'nurse'", "A related word is recognised faster: semantic priming."), it("Faster to read a word you saw a minute ago", "Repetition priming speeds processing of the same item."), it("A brand seems familiar after a glance at a hoarding", "Passing exposure leaves an unconscious trace that later feels familiar.")]),
    ],
    thresholds: null,
    refs: ["Tulving; Squire's taxonomy of long term memory"],
  },
  {
    id: "sb-core-05",
    title: "Who said it? Attention",
    topic: "perception",
    difficulty: 3,
    module: "sensation-perception",
    objective: "Tell the early filter, attenuation, late selection and capacity models of attention apart.",
    exams: exams("all"),
    groups: [
      g("att-broadbent", "Broadbent", [it("An all or none filter, early, by physical features", "Broadbent's filter selects one channel before meaning."), it("The unattended message is blocked before meaning", "Early selection: no meaning reaches awareness."), it("Built on split span digits in two ears", "His split span task showed ear by ear recall."), it("The first filter model of attention", "The 1958 filter model came first.")]),
      g("att-treisman", "Treisman", [it("Unattended input is turned down, not cut off", "Attenuation weakens the unattended channel."), it("Your own name still gets through", "Words with low thresholds break through the weak signal."), it("A mental dictionary with different thresholds", "Her dictionary units fire more easily for important words."), it("Also proposed feature integration theory", "Treisman and Gelade, on binding features.")]),
      g("att-deutsch", "Deutsch and Deutsch", [it("All input is analysed for meaning", "Late selection: everything is processed fully."), it("Selection happens just before the response", "The bottleneck sits at response, not input."), it("The classic late selection view", "Their model is the standard late selection model."), it("Norman later extended this view", "Norman added the role of pertinence to late selection.")]),
      g("att-kahneman", "Kahneman", [it("Attention is a limited pool of mental effort", "His capacity model treats attention as a resource."), it("Arousal can enlarge the available capacity", "Capacity rises and falls with arousal."), it("An allocation policy shares out the effort", "Effort is shared between tasks by a policy."), it("Pupils widen as mental effort rises", "He used pupil size as a measure of effort.")]),
    ],
    thresholds: null,
    refs: ["Broadbent 1958; Treisman 1964; Deutsch and Deutsch 1963; Kahneman 1973"],
  },
  {
    id: "sb-core-06",
    title: "Whose theory of intelligence?",
    topic: "thinking",
    difficulty: 2,
    module: "thinking-language",
    objective: "Match ideas about intelligence to Spearman, Thurstone, Gardner and Sternberg.",
    exams: exams("all"),
    groups: [
      g("iq-spearman", "Spearman", [it("A general factor g behind all tests", "Spearman's g explains why test scores correlate."), it("A specific factor s for each test", "His two factor theory pairs g with s."), it("The positive manifold among test scores", "All mental tests correlate positively, which led him to g."), it("Early use of factor analysis", "Spearman developed factor analysis to find g.")]),
      g("iq-thurstone", "Thurstone", [it("Seven primary mental abilities", "Thurstone named seven, such as verbal and number."), it("Word fluency and perceptual speed as abilities", "Both are among his primary mental abilities."), it("At first denied a single g", "He saw separate abilities, though they later proved to correlate."), it("Multiple factor analysis", "His method extracted several factors.")]),
      g("iq-gardner", "Gardner", [it("Multiple intelligences", "Gardner's best known idea."), it("Musical and bodily kinesthetic intelligence", "Two of his intelligences."), it("Naturalist intelligence added later", "He added it in the 1990s."), it("Built partly on savants and brain damage cases", "Separate abilities can survive or fail alone.")]),
      g("iq-sternberg", "Sternberg", [it("Triarchic theory", "Sternberg's three part theory."), it("Analytical, creative and practical abilities", "The three parts of his theory."), it("Successful intelligence", "His later term for using all three to reach goals."), it("Componential, experiential and contextual parts", "The three subtheories of the triarchic theory.")]),
    ],
    thresholds: null,
    refs: ["Spearman 1904; Thurstone 1938; Gardner 1983; Sternberg 1985"],
  },
  // Developmental psychology
  {
    id: "sb-core-07",
    title: "Which Piaget stage?",
    topic: "lifespan",
    difficulty: 1,
    module: "lifespan",
    objective: "Place abilities, limits and ages in Piaget's four stages of thinking.",
    exams: exams("basic"),
    groups: [
      g("piaget-sensorimotor", "Sensorimotor", [it("Object permanence appears", "Knowing a hidden toy still exists develops in this stage."), it("Birth to about 2 years", "The first stage runs to about age 2."), it("Learns through senses and actions", "Thinking is in action, not yet in symbols."), it("Circular reactions: repeats an act for its effect", "Shaking a rattle again and again is a circular reaction.")]),
      g("piaget-preop", "Preoperational", [it("Fails the three mountains task", "Egocentrism: cannot take another's view."), it("Says the moon follows her home", "Animism and egocentric thinking."), it("About 2 to 7 years", "The second stage."), it("Pretend play and symbols flourish", "Symbolic thought takes off.")]),
      g("piaget-concrete", "Concrete operational", [it("Passes the conservation of liquid task", "Conservation arrives at about 7."), it("About 7 to 11 years", "The third stage."), it("Orders sticks by length (seriation)", "Seriation is a concrete operation."), it("Logic works best on real, present things", "Abstract problems are still hard.")]),
      g("piaget-formal", "Formal operational", [it("Reasons about 'what if' questions", "Hypothetical thinking marks this stage."), it("From about 11 or 12 years", "The final stage."), it("Tests one variable at a time in the pendulum task", "Systematic testing of hypotheses."), it("Thinks about thinking and abstract ideas like justice", "Abstract reasoning develops.")]),
    ],
    thresholds: null,
    refs: ["Piaget and Inhelder; standard developmental texts"],
  },
  {
    id: "sb-core-08",
    title: "Which Erikson crisis?",
    topic: "lifespan",
    difficulty: 2,
    module: "lifespan",
    objective: "Link ages, strengths and examples to four of Erikson's psychosocial crises.",
    exams: exams("basic"),
    groups: [
      g("erik-industry", "Industry or inferiority", [it("About 6 to 12 years", "The school age stage."), it("Strength gained: competence", "Its virtue is competence."), it("Proud of finishing a science project", "Mastering tasks builds industry."), it("Feels 'I am no good at anything' after failures", "Repeated failure leaves inferiority.")]),
      g("erik-identity", "Identity or role confusion", [it("Adolescence", "The teenage stage."), it("Strength gained: fidelity", "Its virtue is fidelity."), it("Tries out career plans and friend groups", "Exploring roles is the task of this stage."), it("Marcia's statuses grew from this stage", "Marcia measured exploration and commitment.")]),
      g("erik-intimacy", "Intimacy or isolation", [it("Young adulthood", "The stage after adolescence."), it("Strength gained: love", "Its virtue is love."), it("Builds a close bond without losing oneself", "Intimacy needs a secure identity."), it("Lonely and cut off despite many contacts", "Isolation is the poor outcome.")]),
      g("erik-generativity", "Generativity or stagnation", [it("Middle adulthood", "Roughly 40 to 65."), it("Strength gained: care", "Its virtue is care."), it("A 50-year-old mentoring juniors at work", "Giving to the next generation."), it("Self-absorbed, with a sense of standing still", "Stagnation is the poor outcome.")]),
    ],
    thresholds: null,
    refs: ["Erikson 1950, 1963; Marcia 1966"],
  },
  // Social psychology
  {
    id: "sb-core-09",
    title: "Which classic study?",
    topic: "social",
    difficulty: 1,
    module: "social",
    objective: "Match set-ups and findings to Milgram, Asch, Zimbardo, and Latane and Darley.",
    exams: exams("basic"),
    groups: [
      g("study-milgram", "Milgram", [it("A 'teacher' gives shocks to a 'learner'", "Milgram's obedience set-up."), it("About 65 percent went to the 450 volt switch", "The headline finding of the main study."), it("Obedience fell when orders came by phone", "Distance from authority lowered obedience."), it("First run at Yale University", "The prestige setting was later varied.")]),
      g("study-asch", "Asch", [it("Which line matches the standard?", "Asch's line judgement task."), it("Confederates gave the wrong answer on purpose", "The group was planted."), it("About a third of answers conformed", "The average conformity rate."), it("One ally cut conformity sharply", "A single dissenter broke the pressure.")]),
      g("study-zimbardo", "Zimbardo", [it("Students randomly made guards or prisoners", "The Stanford prison set-up."), it("Stopped after six days of a planned fourteen", "It was ended early."), it("Held in a basement at Stanford", "The mock prison was built there."), it("Claimed to show the power of roles and uniforms", "The study's claim about situations.")]),
      g("study-latane", "Latane and Darley", [it("A seizure heard over an intercom", "Their bystander set-up."), it("Fewer helped when more listeners seemed present", "The bystander effect."), it("Diffusion of responsibility", "Their explanation."), it("Prompted by the murder of Kitty Genovese", "The case that started the research.")]),
    ],
    thresholds: null,
    refs: ["Milgram 1963, 1974; Asch 1951, 1956; Haney, Banks and Zimbardo 1973; Darley and Latane 1968"],
  },
  {
    id: "sb-core-10",
    title: "Which attribution bias?",
    topic: "social",
    difficulty: 3,
    module: "social",
    objective: "Tell the fundamental attribution error, actor-observer bias, self-serving bias and false consensus apart.",
    exams: exams("all"),
    groups: [
      g("bias-fae", "Fundamental attribution error", [it("Blaming a late colleague's laziness, not the traffic", "Others' acts put down to traits, situation ignored."), it("Ross gave it its name", "Ross called it 'fundamental' in 1977."), it("Also called the correspondence bias", "Gilbert and Jones's other name for it."), it("Judging an essay writer's views though the side was assigned", "Jones and Harris's study.")]),
      g("bias-actor", "Actor-observer bias", [it("My acts due to the situation, yours due to traits", "The difference between actor and observer."), it("Shrinks when you watch a video from the other's view", "Storms showed perspective drives it."), it("Jones and Nisbett's divergent perspectives", "They proposed it."), it("'I snapped because I was tired; he snapped because he is rude'", "Self and other explained differently.")]),
      g("bias-self", "Self-serving bias", [it("Success is mine, failure is the paper's fault", "Credit for wins, blame for losses."), it("Protects self-esteem", "Its usual explanation."), it("A team credits wins to skill, losses to the umpire", "The same pattern in groups."), it("Weaker in depression", "Depressed people show less of it.")]),
      g("bias-consensus", "False consensus", [it("Assuming most classmates share your view of a film", "Overestimating agreement with oneself."), it("Smokers overestimate how many people smoke", "One's own habits seem common."), it("Ross's sandwich board study", "People who agreed to wear the board thought most would."), it("Believing your political views are the majority", "Overestimating how common one's opinions are.")]),
    ],
    thresholds: null,
    refs: ["Ross 1977; Jones and Harris 1967; Jones and Nisbett 1972; Storms 1973; Ross, Greene and House 1977"],
  },
  // Personality
  {
    id: "sb-core-11",
    title: "Which school of personality?",
    topic: "personality_theory",
    difficulty: 2,
    module: "personality-theories",
    objective: "Sort key ideas into psychodynamic, trait, humanistic and social cognitive approaches.",
    exams: exams("basic"),
    groups: [
      g("pers-psychodynamic", "Psychodynamic", [it("Id, ego and superego", "Freud's structural model."), it("Defences guard against anxiety", "Defence mechanisms are a psychodynamic idea."), it("Early childhood shapes adult character", "Childhood experience is central to this school."), it("Projective tests such as the TAT", "Projective tests aim at hidden motives.")]),
      g("pers-trait", "Trait", [it("Cattell's 16 factors from factor analysis", "Cattell's source traits."), it("Eysenck's extraversion and neuroticism", "Eysenck's trait dimensions."), it("Allport's cardinal, central and secondary traits", "Allport's levels of traits."), it("Openness, conscientiousness and agreeableness", "Three of the Big Five.")]),
      g("pers-humanistic", "Humanistic", [it("Unconditional positive regard", "Rogers' condition for growth."), it("Gap between real self and ideal self", "Rogers' incongruence."), it("Self-actualisation", "Maslow's top need and Rogers' tendency."), it("Q-sort of statements about oneself", "Used to compare real and ideal self.")]),
      g("pers-socialcog", "Social cognitive", [it("Reciprocal determinism", "Bandura's model of person, behaviour and setting."), it("Self-efficacy for a specific task", "Bandura's key belief."), it("Internal or external locus of control", "Rotter's idea."), it("If-then signatures across situations", "Mischel and Shoda's CAPS.")]),
    ],
    thresholds: null,
    refs: ["Standard personality theory texts"],
  },
  // Motivation and emotion
  {
    id: "sb-core-12",
    title: "Which theory of emotion?",
    topic: "motivation",
    difficulty: 3,
    module: "motivation-emotion",
    objective: "Tell the James-Lange, Cannon-Bard, Schachter-Singer and Lazarus theories of emotion apart.",
    exams: exams("all"),
    groups: [
      g("emo-jl", "James-Lange", [it("We feel afraid because we tremble", "Body change comes first, the feeling follows."), it("The feeling is noticing the body's change", "Emotion is the perception of arousal."), it("Each emotion should have its own body pattern", "If body change is the feeling, patterns must differ."), it("Facial feedback studies give it some support", "Changing the face can shift the feeling a little.")]),
      g("emo-cb", "Cannon-Bard", [it("Thalamus signals cortex and body at once", "Their account of the brain's role."), it("Feeling and arousal happen together", "Neither causes the other."), it("Body changes are too slow and too alike", "Cannon's main critique of James."), it("Animals cut off from body feedback still show emotion", "Emotion survives without visceral feedback.")]),
      g("emo-ss", "Schachter-Singer", [it("Arousal plus a cognitive label", "The two factors."), it("Adrenaline with an angry or euphoric stooge", "Their classic study."), it("The two factor theory", "Its common name."), it("Attraction felt on a shaky bridge", "Misattributing arousal, as Dutton and Aron found.")]),
      g("emo-lz", "Lazarus", [it("Primary appraisal: is this a threat to me?", "His first appraisal step."), it("Secondary appraisal: can I cope?", "His second appraisal step."), it("Appraisal comes before any arousal", "Thought comes first in his view."), it("Debated Zajonc on whether thought comes first", "The Lazarus and Zajonc debate.")]),
    ],
    thresholds: null,
    refs: ["James 1884; Cannon 1927; Schachter and Singer 1962; Lazarus 1984; Dutton and Aron 1974"],
  },
  // History and schools
  {
    id: "sb-core-13",
    title: "Which school of psychology?",
    topic: "history",
    difficulty: 2,
    module: "foundations",
    objective: "Sort people, ideas and methods into structuralism, functionalism, behaviourism and Gestalt psychology.",
    exams: exams("basic"),
    groups: [
      g("sch-structural", "Structuralism", [it("Trained introspection of elements of experience", "Its method."), it("Titchener at Cornell", "Titchener named and led it in America."), it("Sensations, images and feelings as elements", "The elements it looked for."), it("Faded after Titchener died in 1927", "It had few followers after him.")]),
      g("sch-functional", "Functionalism", [it("What consciousness is for, not what it is made of", "Its central question."), it("William James and the stream of consciousness", "James inspired it."), it("Dewey's reflex arc paper", "A founding paper of the Chicago school."), it("Shaped by Darwin's idea of adaptation", "Mind as a tool for adapting.")]),
      g("sch-behaviour", "Behaviourism", [it("Watson's 1913 manifesto", "Watson launched it."), it("Only observable behaviour counts", "Its rule about what to study."), it("Little Albert's conditioned fear", "Watson and Rayner's study."), it("Skinner's radical version", "Skinner extended it.")]),
      g("sch-gestalt", "Gestalt", [it("The whole is different from the sum of its parts", "Its central claim."), it("Wertheimer's phi phenomenon", "The study that began it."), it("Kohler's chimps solving problems by insight", "Insight learning on Tenerife."), it("Laws of proximity, similarity and closure", "Its laws of grouping.")]),
    ],
    thresholds: null,
    refs: ["Standard history of psychology texts"],
  },
  // Indian psychology
  {
    id: "sb-core-14",
    title: "Which Indian tradition?",
    topic: "indian",
    difficulty: 3,
    module: "foundations",
    objective: "Sort core ideas into Samkhya, Patanjali's Yoga, Buddhism and Advaita Vedanta.",
    exams: exams("basic"),
    groups: [
      g("ind-samkhya", "Samkhya", [it("Purusha and prakriti as two realities", "Samkhya is dualist."), it("Twenty five tattvas", "Purusha plus the twenty four principles of prakriti."), it("Ishvarakrishna's Karika is its main text", "The Samkhya Karika."), it("Kapila is its traditional founder", "Tradition credits Kapila.")]),
      g("ind-yoga", "Yoga (Patanjali)", [it("Stilling the waves of the mind", "Chitta vritti nirodha, Yoga Sutra 1.2."), it("Eight limbs, from yama to samadhi", "Ashtanga yoga."), it("Five kleshas, with ignorance at the root", "Avidya is the root affliction."), it("Abhyasa and vairagya: practice and non-attachment", "The two means named early in the Sutras.")]),
      g("ind-buddhist", "Buddhism", [it("Four noble truths", "The Buddha's first teaching."), it("Anatta: no permanent self", "One of the three marks."), it("The eightfold path", "The fourth noble truth."), it("Vipassana insight meditation", "A Buddhist practice of insight.")]),
      g("ind-vedanta", "Advaita Vedanta", [it("Atman is Brahman", "The self is one with ultimate reality."), it("The world as maya", "Appearance that hides the one reality."), it("Shankara's non-dualism", "Shankara is its great teacher."), it("Neti neti: not this, not this", "Negating every limited idea of the self.")]),
    ],
    thresholds: null,
    refs: ["Samkhya Karika; Yoga Sutras; Pali canon; Shankara's commentaries; Handbook of Indian Psychology"],
  },
];
