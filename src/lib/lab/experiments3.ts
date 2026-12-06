/**
 * Experiments 13 and 14: the two practicals that exist only as full
 * six-stage practicals (simple and choice reaction time, signal detection).
 *
 * They are kept out of EXPERIMENTS on purpose. The mobile app reads that list
 * through /api/app/v1/lab and has a runner for each of its twelve ids; these
 * two have no app runner yet, so the app must not be offered them. The
 * website uses WEB_EXPERIMENTS and webExperimentById.
 */
import { EXPERIMENTS, type LabExperiment } from "./experiments";

export const EXPERIMENTS_3: LabExperiment[] = [
  {
    id: "reaction-time",
    num: 13,
    title: "Simple and choice reaction time",
    area: "Attention",
    level: "Foundation",
    minutes: 12,
    hook: "One lamp, two lamps, four lamps. Measure what each extra choice costs you.",
    question: "Does it take longer to react when there are more things you might have to do?",
    steps: ["Press the lamp that lights up.", "Three blocks: one, two and four lamps.", "Then work out your own slope."],
    finding:
      "Reaction time is shortest when there is only one thing to respond to. It grows as the number of equally likely choices grows, and it grows by about the same amount each time the number of choices doubles.",
    theory: [
      "With one lamp you only have to notice the light and press. With several you must also work out which lamp it is and pick the matching response. That extra deciding takes time.",
      "Hick's law says the time rises in a straight line with the information in the choice, counted in bits. Each doubling of the choices adds one bit, and about the same number of milliseconds.",
      "Simple reaction time is often off the line: going from one lamp to two costs more than going from two to four.",
      "The law has limits. With a lot of practice, or when the response is very natural (pressing the lamp that lights), the slope gets flatter.",
    ],
    clinic: [
      "Slowed reaction time is one sign of slowed processing speed. It is seen after head injury, in dementia, and with the slowing of movement and thought that can come with severe depression.",
      "Many medicines that calm or sedate also slow reaction time. A psychologist does not change medicines, but should note slowing and raise it with the treating doctor.",
      "One slow score means little. Tiredness, low effort, anxiety and an unfamiliar device all slow people down, so it is read with the rest of the assessment.",
    ],
    evidence: {
      status: "Well established",
      note: "The rise of choice reaction time with the number of alternatives is very well replicated. The exact form of the law, and its exceptions with practice and highly compatible responses, are still studied.",
    },
    checks: [
      {
        q: "Going from 2 choices to 4 choices adds how much information?",
        options: ["2 bits", "1 bit", "4 bits", "None"],
        answer: 1,
        why: "Each doubling of equally likely choices adds one bit. 2 choices is 1 bit and 4 choices is 2 bits.",
      },
      {
        q: "Why is simple reaction time shorter than choice reaction time?",
        options: ["The light is brighter", "There is nothing to decide: only notice and press", "People try harder", "The finger is closer"],
        answer: 1,
        why: "Choice reaction time adds working out which signal it is and choosing the response.",
      },
      {
        q: "A client's reaction times are slow on one testing day. What is the best first thought?",
        options: ["This proves brain damage", "Many things slow reaction time, so read it with the rest of the assessment", "The test is useless", "Their medicine must be stopped"],
        answer: 1,
        why: "Sleep, effort, mood, anxiety and sedating medicines all slow people. A psychologist notes it and discusses medicines with the treating doctor, never changes them.",
      },
    ],
    reflect: "Where in daily life does having more options slow you down? What would make the choice faster?",
    related: ["assessment", "neurocognitive", "statistics"],
  },
  {
    id: "signal-detection",
    num: 14,
    title: "Signal detection",
    area: "Perception",
    level: "Intermediate",
    minutes: 12,
    hook: "Was there a gap, or not? Separate how well you see from how easily you say yes.",
    question: "When a signal is faint, what decides your answer: your senses, or your willingness to say yes?",
    steps: ["Rings flash up. Say if one had a gap.", "Count your hits and false alarms.", "Work out your own d′ and criterion."],
    finding:
      "When a signal is weak, people miss some signals and also report some that were never there. Two people with the same eyesight can give very different answers, because one says yes easily and the other only when sure.",
    theory: [
      "Every look gives noisy evidence. A gap makes the evidence stronger on average, but the two cases overlap, so no rule for answering can be right every time.",
      "Sensitivity (d′) is how far apart the two cases are for you: how well you can tell gap from no gap. The criterion (c) is where you draw the line for saying yes.",
      "You can move your criterion at will, for example if misses are costly. You cannot raise your sensitivity just by wanting to.",
    ],
    clinic: [
      "Every screening test and every diagnostic decision has hits, misses and false alarms. Moving a cut-off score trades misses for false alarms. It does not make the test better at telling people apart.",
      "Where a miss could cost a life, as in asking about suicide risk, a loose criterion is chosen on purpose. More people are asked follow-up questions and assessed more fully, so that fewer people at risk are missed. Asking directly about suicide does not put the idea in someone's head.",
      "Research on people who hear voices has often found a looser criterion for reporting a voice in noise, not sharper hearing. This is a finding about groups and is not a test for one person.",
    ],
    evidence: {
      status: "Established, details debated",
      note: "Signal detection theory is a standard, well-tested framework. The finding of a looser criterion in people who hear voices comes from group studies and varies between them.",
    },
    checks: [
      {
        q: "A screening questionnaire's cut-off score is lowered so that more people screen positive. What changes?",
        options: ["The test becomes more sensitive in the d′ sense", "The criterion: more hits, and more false alarms too", "Nothing changes", "False alarms fall"],
        answer: 1,
        why: "A lower cut-off is a looser criterion. It catches more true cases and wrongly flags more people. How well the test separates the two groups stays the same.",
      },
      {
        q: "Someone says yes on every single trial. What do they get?",
        options: ["100% hits and 100% false alarms, so d′ is zero", "A very high d′", "No false alarms", "A strict criterion"],
        answer: 0,
        why: "All hits, but all false alarms too. The two rates are equal, so sensitivity is zero. The hit rate alone would have looked perfect.",
      },
      {
        q: "Which of these can a person change just by deciding to?",
        options: ["Their sensitivity", "Their criterion", "Both equally", "Neither"],
        answer: 1,
        why: "Willingness to say yes moves with instructions and pay-offs. Sensitivity depends on the signal and the senses.",
      },
    ],
    reflect: "Think of a decision where a miss and a false alarm cost very different amounts. Where would you set the criterion, and why?",
    related: ["sensation-perception", "statistics", "assessment"],
  },
];

/** Everything the website's Lab shows: the twelve the app also knows, plus the web-only practicals. */
export const WEB_EXPERIMENTS: LabExperiment[] = [...EXPERIMENTS, ...EXPERIMENTS_3];

export function webExperimentById(id: string): LabExperiment | undefined {
  return WEB_EXPERIMENTS.find((e) => e.id === id);
}
