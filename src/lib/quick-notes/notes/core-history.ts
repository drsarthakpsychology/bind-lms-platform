import type { Source, Theory } from "../types";

/** History of psychology: its roots, its schools, and clinical psychology and care. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Quick Notes builder, against standard history of psychology textbooks", checkedOn: "2026-11-29", clinician: "pending" };

const confusions = (points: string[]) => ({ title: "Common confusions", points });

export const CORE_HISTORY: Theory[] = [
  {
    id: "theory-schools",
    type: "theory",
    title: "Schools of psychology, from Wundt to the cognitive revolution",
    aka: ["History of psychology", "Wundt", "Structuralism", "Titchener", "Functionalism", "William James", "Behaviourism", "Watson", "Gestalt psychology", "Psychoanalysis", "Humanistic psychology", "Third force", "Cognitive revolution", "Introspection", "Leipzig 1879"],
    topic: "theory",
    oneLine: "Each school answered the last: parts of consciousness, its uses, behaviour only, wholes, the unconscious, growth, then thought.",
    who: "Wundt, Titchener, James, Watson, Skinner, Wertheimer, Kohler, Koffka, Freud, Rogers, Maslow, Neisser",
    when: "1879 to the 1970s",
    coreIdea: "What psychology studies, and how, has changed with each school.",
    tables: [
      {
        title: "The schools",
        table: {
          head: ["School", "Key people", "Studied", "Method"],
          rows: [
            ["Structuralism", "Wundt, Titchener", "Elements of conscious experience", "Trained introspection"],
            ["Functionalism", "James, Dewey, Angell", "What the mind is for: adapting", "Observation, many methods"],
            ["Behaviourism", "Watson, Skinner", "Observable behaviour only", "Lab experiments, conditioning"],
            ["Gestalt", "Wertheimer, Kohler, Koffka", "Wholes in perception and insight", "Demonstrations, experiments"],
            ["Psychoanalysis", "Freud", "The unconscious and early life", "Case studies, free association"],
            ["Humanistic", "Rogers, Maslow", "Growth, free will, the self", "Client accounts, therapy"],
            ["Cognitive", "Neisser, Miller, Broadbent", "Thinking, memory, attention", "Experiments, computer models"],
          ],
        },
      },
      {
        title: "A few key dates",
        table: {
          head: ["Year", "Event"],
          rows: [
            ["1879", "Wundt's laboratory in Leipzig: often called the start of experimental psychology"],
            ["1890", "William James, The Principles of Psychology"],
            ["1900", "Freud, The Interpretation of Dreams"],
            ["1905", "Binet and Simon's intelligence scale"],
            ["1912", "Wertheimer's paper on apparent motion (phi): start of Gestalt"],
            ["1913", "Watson's behaviourist manifesto"],
            ["1956 to 1967", "Cognitive revolution, ending with Neisser's book Cognitive Psychology"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Introspection", means: "Trained looking inward to report the elements of experience" },
      { term: "Voluntarism", means: "Wundt's own name for his system: the will organises experience" },
      { term: "Stream of consciousness", means: "James: consciousness flows and cannot be cut into fixed parts" },
      { term: "Phi phenomenon", means: "Seeing motion when two lights flash one after another" },
      { term: "Third force", means: "Humanistic psychology, after psychoanalysis and behaviourism" },
      { term: "Zeitgeist", means: "The spirit of the times that makes some ideas ready to appear" },
    ],
    inTheClinic: [
      "Behaviour therapy grew from behaviourism; CBT joined it with the cognitive revolution",
      "Person centred counselling, widely used in Indian college counselling, comes from humanism",
      "Psychodynamic therapy keeps Freud's focus on hidden patterns and early relationships",
      "Gestalt therapy (Perls) is a different thing from Gestalt psychology, though it borrowed the name",
    ],
    limits: [
      "Neat school by school stories hide overlap; many people worked across schools",
      "These histories centre Europe and America; India had its own long traditions of mind study",
    ],
    more: [
      confusions([
        "Structuralism was named by Titchener; Wundt's own system is better called voluntarism",
        "Functionalism asked what the mind does; structuralism asked what it is made of",
        "Watson founded behaviourism in 1913; Skinner's radical behaviourism came later",
        "Gestalt psychology studied perception; Gestalt therapy is a later form of psychotherapy",
      ]),
    ],
    example: {
      title: "One question, seven schools: why does a student fear exams?",
      lines: [
        "Structuralist: report the sensations and feelings of fear itself",
        "Functionalist: how does the fear help or harm adapting to college life?",
        "Behaviourist: fear was conditioned by past failures and punishment",
        "Gestalt: the exam is seen as a whole threatening situation, not separate parts",
        "Psychoanalytic: fear may echo an unconscious conflict with a strict parent",
        "Humanistic: worth feels conditional on marks; cognitive: 'one failure means I am useless'",
      ],
    },
    links: { moduleId: "foundations", related: ["theory-psychology-india", "theory-perception", "theory-personality-psychodynamic"] },
    source: SRC,
    keywords: ["Wundt", "Leipzig", "1879", "Titchener", "James", "Dewey", "Watson", "Skinner", "Pavlov", "Wertheimer", "Kohler", "Koffka", "Freud", "Rogers", "Maslow", "Neisser", "Ebbinghaus", "introspection"],
  },
  {
    id: "theory-history-roots",
    type: "theory",
    title: "Roots of psychology: philosophy, physiology and the big debates",
    aka: ["Philosophical roots", "Plato", "Aristotle", "Descartes", "Dualism", "Locke", "Tabula rasa", "Empiricism", "Nativism", "Darwin", "Galton", "Fechner", "Psychophysics", "Helmholtz", "Nature and nurture", "Free will and determinism"],
    topic: "theory",
    oneLine: "Philosophy asked the questions about mind and knowledge; physiology and evolution gave the methods; the old debates still shape research.",
    who: "Plato, Aristotle, Rene Descartes, John Locke, Charles Darwin, Francis Galton, Hermann von Helmholtz, Ernst Weber, Gustav Fechner, Paul Broca",
    when: "Ancient Greece to the 1870s",
    coreIdea: "Psychology became a science when old questions about the mind met the measuring methods of physiology.",
    tables: [
      {
        title: "Who gave what",
        table: {
          head: ["Thinker", "Idea"],
          rows: [
            ["Plato", "Some knowledge is inborn (nativism)"],
            ["Aristotle", "Knowledge comes through the senses; ideas link by similarity, contrast and nearness in time"],
            ["Descartes", "Mind and body are separate but interact (dualism); reflexes are mechanical"],
            ["Locke", "The mind starts as a blank slate filled by experience (empiricism)"],
            ["Darwin", "Behaviour and mind evolve to help survival; this led to functionalism"],
            ["Galton", "Measured individual differences; coined nature and nurture; early twin ideas; also launched eugenics"],
            ["Weber and Fechner", "Psychophysics: the smallest noticed change grows with the size of the stimulus"],
            ["Helmholtz, Broca", "Measured nerve speed; linked speech production to a part of the left frontal lobe"],
          ],
        },
      },
      {
        title: "The big debates",
        table: {
          head: ["Debate", "One side", "Other side"],
          rows: [
            ["Nature and nurture", "Genes and biology", "Learning and environment"],
            ["Mind and body", "Two different things (dualism)", "One thing seen two ways (monism)"],
            ["Free will and determinism", "We choose", "Causes we do not control decide"],
            ["Nomothetic and idiographic", "General laws for all people", "The unique individual"],
            ["Continuity and stages", "Change is gradual", "Change comes in steps"],
            ["Reductionism and holism", "Explain by parts, such as neurons", "Explain by the whole person in context"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Empiricism", means: "Knowledge comes from experience and observation" },
      { term: "Nativism", means: "Some knowledge or abilities are inborn" },
      { term: "Weber's law", means: "The just noticeable difference is a constant fraction of the original stimulus" },
      { term: "Interactionism", means: "Descartes: mind and body affect each other" },
      { term: "Eugenics", means: "Galton's movement to 'improve' humans by controlling breeding; caused grave harm" },
    ],
    inTheClinic: [
      "Most problems are both nature and nurture; family history and life events are both asked about",
      "The biopsychosocial model is a modern answer to reductionism",
      "Case formulation is idiographic; diagnosis and scales are nomothetic",
    ],
    limits: ["This story centres Europe; Indian, Chinese and Islamic thinkers also studied the mind", "Debates are rarely either or; modern work looks at how the sides interact"],
    more: [
      { title: "Common confusions", points: ["Locke, not Aristotle, is linked with the term tabula rasa in psychology texts", "Fechner founded psychophysics; Weber's earlier work gave the law its name", "Descartes was a dualist but also gave a mechanical account of reflexes"] },
    ],
    example: {
      title: "One child, the old debates",
      lines: [
        "Meera, 7, in Bhopal, is anxious and clings to her mother at school",
        "Nature: her mother and aunt are anxious; nurture: the family moved city three times in two years",
        "Determinism and free will: we explain causes, and still help her choose brave steps",
        "Nomothetic: anxiety scales; idiographic: what school means to Meera herself",
        "Holism: plan with school, home and her own fears together",
      ],
    },
    links: { moduleId: "foundations", related: ["theory-schools", "theory-history-clinical", "theory-psychology-india"] },
    source: SRC,
    keywords: ["Plato", "Aristotle", "Descartes", "dualism", "Locke", "tabula rasa", "empiricism", "nativism", "Darwin", "Galton", "eugenics", "Weber", "Fechner", "psychophysics", "Helmholtz", "Broca", "nature nurture", "free will"],
  },
  {
    id: "theory-history-clinical",
    type: "theory",
    title: "History of clinical psychology and mental health care",
    aka: ["History of clinical psychology", "Moral treatment", "Pinel", "Tuke", "Kraepelin", "Witmer", "Boulder model", "Scientist-practitioner", "Deinstitutionalisation", "History of DSM", "Mental health law India history"],
    topic: "theory",
    oneLine: "From chains to moral treatment, from asylums to community care, and from case notes to tested therapies and shared diagnostic systems.",
    who: "Philippe Pinel, William Tuke, Emil Kraepelin, Lightner Witmer, Sigmund Freud, Hans Eysenck",
    when: "1790s to now",
    coreIdea: "Care for mental illness has moved toward rights, evidence and the community, though unevenly and with setbacks.",
    tables: [
      {
        title: "Landmarks",
        table: {
          head: ["When", "Event"],
          rows: [
            ["1790s", "Pinel in Paris and Tuke in York begin moral treatment: kindness and routine, not chains"],
            ["1896", "Witmer opens the first psychological clinic, in Pennsylvania"],
            ["1899", "Kraepelin separates dementia praecox from manic-depressive illness"],
            ["1917", "Army Alpha and Beta tests: group testing spreads"],
            ["1949", "Boulder conference: the scientist-practitioner model of training"],
            ["1952", "First antipsychotic, chlorpromazine; first DSM; Eysenck questions whether therapy works"],
            ["1950s to 1980s", "Behaviour therapy, then CBT; large asylums close in many countries"],
            ["1980, 2013, 2022", "DSM-III with set criteria; DSM-5; DSM-5-TR. ICD-11 in use from 2022"],
          ],
        },
      },
      {
        title: "India",
        table: {
          head: ["When", "Event"],
          rows: [
            ["1912", "Indian Lunacy Act: custody-focused law"],
            ["1982", "National Mental Health Programme"],
            ["1987", "Mental Health Act replaces the Lunacy Act"],
            ["1996", "District Mental Health Programme begins"],
            ["2017", "Mental Healthcare Act: a rights-based law"],
            ["2022", "Tele MANAS, the national tele mental health service"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Moral treatment", means: "Humane care with routine, work and respect, in place of restraint" },
      { term: "Scientist-practitioner", means: "Clinicians trained both to do therapy and to use and produce research" },
      { term: "Deinstitutionalisation", means: "Moving care from large hospitals to the community" },
      { term: "Evidence-based practice", means: "Best research, clinical skill and the client's values, together" },
    ],
    inTheClinic: [
      "Chaining and unmodified ECT are now banned under Indian law: history explains why",
      "Set criteria since DSM-III made diagnosis more reliable, not always more valid",
      "Training in research is part of being a clinical psychologist, from the Boulder model",
    ],
    limits: ["Asylum closure without community services left many without care", "These timelines leave out much of the care given by families and healers"],
    more: [
      { title: "Common confusions", points: ["Witmer, not Freud, opened the first psychological clinic", "Kraepelin's dementia praecox was later renamed schizophrenia by Bleuler", "DSM-III, not DSM-I, brought set criteria for each diagnosis"] },
    ],
    example: {
      title: "One patient across a century",
      lines: [
        "1910s: a young man with voices in India would likely be held in an asylum under the Lunacy Act",
        "1950s: chlorpromazine might let him leave the ward",
        "1990s: a district programme might treat him near home",
        "Today: under the MHCA he has a right to care, can write an advance directive, and gets CBT and family work",
      ],
    },
    links: { moduleId: "foundations", related: ["theory-schools", "theory-history-roots", "assess-law-mhca", "theory-psychology-india"] },
    source: SRC,
    keywords: ["Pinel", "Tuke", "moral treatment", "Witmer", "1896", "Kraepelin", "Bleuler", "Boulder", "scientist practitioner", "Eysenck", "chlorpromazine", "DSM-III", "ICD-11", "Lunacy Act", "NMHP", "DMHP", "Tele MANAS"],
  },
];
