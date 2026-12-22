import "server-only";
import { EXPERIMENTS, type LabExperiment, type LabSources } from "./experiments";
import { WEB_EXPERIMENTS } from "./experiments3";

/**
 * The educator-only side of each Lab experiment: original studies, textbook
 * references and the notes a reviewer should check. This file is server-only
 * on purpose. No code the student's browser downloads may import it (a test
 * walks the imports to prove it). Admin pages and the app API join it in on
 * the server.
 */
export const LAB_SOURCES: Record<string, LabSources> = {
  "digit-span": {
    refs: [
      "Miller, G. A. (1956). The magical number seven, plus or minus two. Psychological Review, 63(2), 81 to 97.",
      "Cowan, N. (2001). The magical number 4 in short-term memory. Behavioral and Brain Sciences, 24(1), 87 to 114.",
    ],
    bookRefs: [],
    review: [
      "Confirm the stop rule wording matches the intelligence battery your students are trained on.",
    ],
  },
  "serial-position": {
    refs: [
      "Murdock, B. B. (1962). The serial position effect of free recall. Journal of Experimental Psychology, 64(5), 482 to 488.",
      "Glanzer, M., & Cunitz, A. R. (1966). Two storage mechanisms in free recall. Journal of Verbal Learning and Verbal Behavior, 5(4), 351 to 360.",
    ],
    bookRefs: [],
    review: [
      "Word pool is everyday English nouns; check suitability for students whose first language is not English.",
    ],
  },
  stroop: {
    refs: [
      "Stroop, J. R. (1935). Studies of interference in serial verbal reactions. Journal of Experimental Psychology, 18(6), 643 to 662.",
      "MacLeod, C. M. (1991). Half a century of research on the Stroop effect: An integrative review. Psychological Bulletin, 109(2), 163 to 203.",
    ],
    bookRefs: [],
    review: [
      "Colour set avoids red/green-only contrasts but students with colour-vision differences should be offered the text-label option (built in).",
    ],
  },
  "change-detection": {
    refs: [
      "Luck, S. J., & Vogel, E. K. (1997). The capacity of visual working memory for features and conjunctions. Nature, 390, 279 to 281.",
      "Cowan, N. (2001). The magical number 4 in short-term memory. Behavioral and Brain Sciences, 24(1), 87 to 114.",
      "Rouder, J. N., Morey, R. D., Morey, C. C., & Cowan, N. (2011). How to measure working memory capacity in the change detection paradigm. Psychonomic Bulletin & Review, 18, 324 to 330.",
    ],
    bookRefs: [],
    review: [
      "Colour palette chosen to be distinguishable; check with students who have colour-vision differences.",
    ],
  },
  "muller-lyer": {
    refs: [
      "Müller-Lyer, F. C. (1889). Optische Urteilstäuschungen. Archiv für Physiologie, Supplement, 263 to 270.",
      "Segall, M. H., Campbell, D. T., & Herskovits, M. J. (1966). The influence of culture on visual perception. Bobbs-Merrill.",
    ],
    bookRefs: [],
    review: [
      "Cross-cultural claims are marked as debated; educator may want to add a local (Indian) research note.",
    ],
  },
  schedules: {
    refs: [
      "Ferster, C. B., & Skinner, B. F. (1957). Schedules of reinforcement. Appleton-Century-Crofts.",
      "Skinner, B. F. (1938). The behavior of organisms. Appleton-Century.",
    ],
    bookRefs: [],
    review: [
      "Simulation is labelled as a teaching model. Check the extinction-burst wording matches the therapies module.",
    ],
  },
  "bias-spotter": {
    refs: [
      "Tversky, A., & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. Science, 185(4157), 1124 to 1131.",
      "Croskerry, P. (2003). The importance of cognitive errors in diagnosis and strategies to minimize them. Academic Medicine, 78(8), 775 to 780.",
      "Reiss, S., Levitan, G. W., & Szyszko, J. (1982). Emotional disturbance and mental retardation: Diagnostic overshadowing. American Journal of Mental Deficiency, 86(6), 567 to 574.",
    ],
    bookRefs: [],
    review: [
      "Vignettes are fictional. Check they are culturally appropriate and do not stigmatise.",
    ],
  },
  pavlov: {
    refs: [
      "Pavlov, I. P. (1927). Conditioned reflexes (G. V. Anrep, Trans.). Oxford University Press.",
      "Rescorla, R. A., & Wagner, A. R. (1972). A theory of Pavlovian conditioning: Variations in the effectiveness of reinforcement and nonreinforcement. In A. H. Black & W. F. Prokasy (Eds.), Classical conditioning II: Current research and theory (pp. 64 to 99). Appleton-Century-Crofts.",
      "Bouton, M. E. (2004). Context and behavioral processes in extinction. Learning & Memory, 11(5), 485 to 494.",
      "Watson, J. B., & Rayner, R. (1920). Conditioned emotional reactions. Journal of Experimental Psychology, 3(1), 1 to 14.",
      "Garcia, J., & Koelling, R. A. (1966). Relation of cue to consequence in avoidance learning. Psychonomic Science, 4(3), 123 to 124.",
      "Bernstein, I. L. (1978). Learned taste aversions in children receiving chemotherapy. Science, 200(4347), 1302 to 1303.",
    ],
    bookRefs: [],
    review: [
      "Teaching model only: fixed learning rates (0.30 pairing, 0.25 extinction, 50% of extinction fades after a rest). Check wording does not imply real data.",
      "Little Albert is described as an ethics lesson. Who Albert was is still disputed; the text avoids naming him.",
      "Check the chemotherapy example matches what oncology and liaison psychiatry teaching uses locally.",
    ],
  },
  "design-study": {
    refs: [
      "Shadish, W. R., Cook, T. D., & Campbell, D. T. (2002). Experimental and quasi-experimental designs for generalized causal inference. Houghton Mifflin.",
      "Orne, M. T. (1962). On the social psychology of the psychological experiment: With particular reference to demand characteristics and their implications. American Psychologist, 17(11), 776 to 783.",
      "Barnett, A. G., van der Pols, J. C., & Dobson, A. J. (2005). Regression to the mean: What it is and how to deal with it. International Journal of Epidemiology, 34(1), 215 to 220.",
    ],
    bookRefs: [],
    review: [
      "The eight threats and the rule for closing each are a simplified scheme for teaching. Check they match the research methods syllabus.",
      "The claim is fictional and is not a comment on any real app.",
    ],
  },
  "correlation-cause": {
    refs: [
      "Shadish, W. R., Cook, T. D., & Campbell, D. T. (2002). Experimental and quasi-experimental designs for generalized causal inference. Houghton Mifflin.",
      "Schönbrodt, F. D., & Perugini, M. (2013). At what sample size do correlations stabilize? Journal of Research in Personality, 47(5), 609 to 612.",
      "Simmons, J. P., Nelson, L. D., & Simonsohn, U. (2011). False-positive psychology. Psychological Science, 22(11), 1359 to 1366.",
    ],
    bookRefs: [],
    review: [
      "All data are simulated with a known structure, and each run differs. Headlines are fictional.",
      "The small-sample example is deliberately chosen from many draws to look striking; the text explains this.",
    ],
  },
  conservation: {
    refs: [
      "Piaget, J. (1952). The child's conception of number. Routledge & Kegan Paul.",
      "McGarrigle, J., & Donaldson, M. (1974). Conservation accidents. Cognition, 3(4), 341 to 350.",
      "Donaldson, M. (1978). Children's minds. Fontana.",
    ],
    bookRefs: [],
    review: [
      "Transcripts and names are fictional and written for teaching. Check they read naturally for Indian children and families.",
      "Age bands are Piaget's and are given as rough guides with the debate noted. Consider adding cross-cultural Piagetian work (for example Dasen) after checking the citation.",
    ],
  },
  attribution: {
    refs: [
      "Jones, E. E., & Harris, V. A. (1967). The attribution of attitudes. Journal of Experimental Social Psychology, 3(1), 1 to 24.",
      "Ross, L. (1977). The intuitive psychologist and his shortcomings: Distortions in the attribution process. In L. Berkowitz (Ed.), Advances in experimental social psychology (Vol. 10, pp. 173 to 220). Academic Press.",
      "Miller, J. G. (1984). Culture and the development of everyday social explanation. Journal of Personality and Social Psychology, 46(5), 961 to 978.",
      "Gilbert, D. T., & Malone, P. S. (1995). The correspondence bias. Psychological Bulletin, 117(1), 21 to 38.",
      "Malle, B. F. (2006). The actor-observer asymmetry in attribution: A (surprising) meta-analysis. Psychological Bulletin, 132(6), 895 to 919.",
    ],
    bookRefs: [],
    review: [
      "Vignettes are fictional. Check they are culturally appropriate and that the language case does not read as a comment on any group.",
      "The slider is a teaching device, not a validated measure of attribution style.",
    ],
  },
  "reaction-time": {
    refs: [
      "Hick, W. E. (1952). On the rate of gain of information. Quarterly Journal of Experimental Psychology, 4(1), 11 to 26.",
      "Hyman, R. (1953). Stimulus information as a determinant of reaction time. Journal of Experimental Psychology, 45(3), 188 to 196.",
      "Proctor, R. W., & Schneider, D. W. (2018). Hick's law for choice reaction time: A review. Quarterly Journal of Experimental Psychology, 71(6), 1281 to 1299.",
    ],
    bookRefs: [],
    review: [
      "Clinical lines on slowed processing (head injury, dementia, depression, sedating medicines) are general statements; educator to confirm wording.",
      "Uses log2(N) for bits (Hyman's form), with 1 choice as 0 bits. Hick's original form used log2(N + 1).",
      "Touch screens add movement time with four lamps; the slope is a rough classroom estimate, not a clinical measure.",
    ],
  },
  "signal-detection": {
    refs: [
      "Green, D. M., & Swets, J. A. (1966). Signal detection theory and psychophysics. Wiley.",
      "Stanislaw, H., & Todorov, N. (1999). Calculation of signal detection theory measures. Behavior Research Methods, Instruments, & Computers, 31(1), 137 to 149.",
      "Macmillan, N. A., & Kaplan, H. L. (1985). Detection theory analysis of group data. Psychological Bulletin, 98(1), 185 to 199.",
      "Brookwell, M. L., Bentall, R. P., & Varese, F. (2013). Externalizing biases and hallucinations in source-monitoring, self-monitoring and signal detection studies: a meta-analytic review. Psychological Medicine, 43(12), 2465 to 2475.",
    ],
    bookRefs: [],
    review: [
      "Clinical lines to verify: cut-off scores trade misses for false alarms; a deliberately loose criterion when asking about suicide risk; group finding of a looser criterion in voice hearing (Brookwell et al., 2013).",
      "Rates of 0 or 1 are replaced by 1/(2N) and 1 - 1/(2N) (formulas as given in Stanislaw and Todorov, 1999).",
      "Task difficulty (12 rings, 150 ms flash, then a cover) has not been piloted with students; d′ may run high or low on some screens.",
    ],
  },
};

export type LabExperimentFull = LabExperiment & LabSources;

const NONE: LabSources = { refs: [], bookRefs: [], review: [] };

export function sourcesFor(id: string): LabSources {
  return LAB_SOURCES[id] ?? NONE;
}

/** The experiment with its sources and review notes joined in. Server code only. */
export function withSources(e: LabExperiment): LabExperimentFull {
  return { ...e, ...sourcesFor(e.id) };
}

/** Every experiment the website shows, with sources. */
export function webExperimentsFull(): LabExperimentFull[] {
  return WEB_EXPERIMENTS.map(withSources);
}

/** The twelve experiments the app knows, with sources. */
export function experimentsFull(): LabExperimentFull[] {
  return EXPERIMENTS.map(withSources);
}
