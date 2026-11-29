import type { PrepQuestion } from "@/lib/prep/types";
import { ALL, NMS, qx } from "./qbx3-kit";

/** History and systems r6: chronology and the humanistic movement. */
const { mcq, mt } = qx("history-systems", NMS, "foundations");

export const QUESTIONS_R6: PrepQuestion[] = [
  mt("hs-r6-01", "chronology", 2,
    "Match the event (List I) with its year (List II).",
    ["Wundt's laboratory in Leipzig", "James's The Principles of Psychology", "Watson's behaviourist manifesto", "Neisser's Cognitive Psychology"],
    ["1913", "1967", "1879", "1890"],
    ["A-III, B-IV, C-I, D-II", "A-IV, B-III, C-I, D-II", "A-III, B-IV, C-II, D-I", "A-III, B-I, C-IV, D-II"], 0,
    "Wundt's laboratory opened in 1879, James's Principles appeared in 1890, Watson's manifesto in 1913 and Neisser's book in 1967. Swapping Wundt and James puts James before the first laboratory, swapping Watson and Neisser puts the cognitive book before behaviourism, and placing James in 1913 confuses his book with Watson's paper.",
    { exams: ALL, ref: "Standard history texts" }),
  mcq("hs-r6-02", "chronology", 3,
    "Which of these came first?",
    ["Watson and Rayner's Little Albert study", "Wertheimer's paper on the phi phenomenon", "Skinner's The Behavior of Organisms", "Rogers' Client-Centered Therapy"], 1,
    "Wertheimer's phi paper was published in 1912. Watson and Rayner's Little Albert study followed in 1920, Skinner's book in 1938 and Rogers' book in 1951.",
    { exams: ALL, ref: "Standard history texts" }),
  mcq("hs-r6-03", "humanistic-movement", 2,
    "The Association for Humanistic Psychology, which launched the 'third force', was founded in the early 1960s mainly by",
    ["Watson and Skinner", "Maslow and others including Rogers", "Freud and Jung", "Wertheimer and Kohler"], 1,
    "Maslow, with colleagues such as Rogers, Rollo May and Charlotte Buhler, founded the association around 1961 to 1962 as an alternative to psychoanalysis and behaviourism. Watson and Skinner led behaviourism, one of the forces humanism set itself against. Freud and Jung belong to psychoanalysis. Wertheimer and Kohler founded Gestalt psychology.",
    { exams: ALL, ref: "DeCarvalho 1991" }),
  mcq("hs-r6-04", "humanistic-movement", 3,
    "Rollo May and Viktor Frankl are best linked with which strand of the humanistic movement?",
    ["Existential psychology, focused on meaning, freedom and anxiety", "Radical behaviourism, focused on schedules of reward", "Structuralism, focused on elements of sensation", "Ego psychology, focused on defences of the ego"], 0,
    "May brought European existential thought to American psychology, and Frankl's logotherapy centred on the will to meaning, shaped by his years in concentration camps. Radical behaviourism is Skinner's. Structuralism is Titchener's. Ego psychology belongs to Anna Freud and Hartmann in the psychoanalytic line.",
    { exams: ALL, ref: "May 1958; Frankl 1946" }),
  mcq("hs-r6-05", "chronology", 2,
    "The first department of psychology in India was set up at the University of Calcutta in",
    ["1905", "1915", "1947", "1962"], 1,
    "N. N. Sengupta began the department in 1915, with experimental work in the Wundtian tradition, and Girindrasekhar Bose later headed it. 1905 is the year of the Binet and Simon scale, 1947 is Independence, and 1962 is too late for the first department.",
    { exams: ALL, ref: "Dalal 2002; Sinha 1986" }),
];
