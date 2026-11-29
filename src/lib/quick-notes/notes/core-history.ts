import type { Source, Theory } from "../types";

/** History and schools of psychology. */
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
];
