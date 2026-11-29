import type { Source, Theory } from "../types";

/** Geropsychology: ageing well, cognition, late-life mood, abuse and caregivers in India. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };

export const APPLIED_AGEING: Theory[] = [
  {
    id: "theory-ageing-well",
    type: "theory",
    title: "Geropsychology: ageing well, late-life mood and care",
    aka: ["Geropsychology", "Psychology of ageing", "SOC model", "Socioemotional selectivity", "Cognitive reserve", "Late-life depression", "Elder abuse", "Caregiver burden", "Life review"],
    topic: "older",
    oneLine: "Most older people keep knowledge and wellbeing; watch for depression, delirium, abuse and caregiver strain, which are common and treatable.",
    who: "Paul Baltes, Laura Carstensen, Robert Butler, Erik Erikson, Yaakov Stern",
    coreIdea: "Ageing brings losses and gains; people do well by choosing, practising and working around losses.",
    tables: [
      {
        title: "Theories of ageing well",
        table: {
          head: ["Theory", "Idea", "Example"],
          rows: [
            ["Selection, optimisation, compensation", "Choose fewer goals, practise them, use new means for losses", "A singer of 78 sings fewer ragas, practises more, slows before fast passages"],
            ["Socioemotional selectivity", "With less time ahead, people pick fewer, closer ties", "Fewer parties, more time with a sister and old friends"],
            ["Activity and continuity", "Wellbeing comes from staying engaged and keeping one's ways", "A retired teacher tutors village children"],
            ["Integrity versus despair", "Late life review: accepting one's life as lived", "Reminiscence groups at a day centre"],
          ],
        },
      },
      {
        title: "Change in thinking with age",
        table: {
          head: ["Normal ageing", "Needs assessment"],
          rows: [
            ["Slower speed, slower new problem solving", "Getting lost on familiar routes"],
            ["Names on the tip of the tongue, recalled later", "Repeating the same question within minutes"],
            ["Knowledge and vocabulary kept", "Trouble with money, cooking or medicines"],
            ["Stable over months", "Sudden confusion or drowsiness: think delirium, a doctor now"],
          ],
        },
      },
    ],
    keyTerms: [
      { term: "Fluid and crystallised", means: "Fluid ability declines earlier; crystallised knowledge holds up into late life" },
      { term: "Cognitive reserve", means: "Education and complex work help the brain cope with damage, so symptoms appear later" },
      { term: "Caregiver burden", means: "Strain from caring; measured with tools like the Zarit interview" },
      { term: "Elderline", means: "The national helpline for older people, 14567" },
    ],
    inTheClinic: [
      "In older people, depression often shows as body aches, poor sleep and memory complaints",
      "Older men who are bereaved, live alone or drink have raised suicide risk: ask directly",
      "See the older person alone at some point in every visit",
      "New confusion after a new medicine or an infection goes to the doctor today; psychologists never change medicines",
    ],
    limits: ["Most theories come from Western samples; joint families and migration of children change the picture in India", "Successful ageing ideas can blame people for illness they cannot help"],
    more: [
      { title: "Common confusion", points: ["Depression with memory complaints is not dementia; it improves with treatment", "Delirium comes on over hours to days and fluctuates; dementia comes on slowly", "Less social activity is not always loss; it can be chosen closeness"] },
      { title: "Indian settings", points: ["Financial and emotional abuse by family is common and rarely reported", "The senior citizens' maintenance law lets parents claim maintenance through a tribunal", "Daughters-in-law often carry dementia care alone; screen them too"] },
    ],
    example: {
      title: "Forgetful after his wife's death",
      lines: [
        "Mr Banerjee, 70, Kolkata: four months after his wife died, he says his memory is gone and he is a burden.",
        "Tests: many 'I don't know' answers, low effort; mood low, weight down, sleep broken.",
        "He has passive wishes to die, no plan. A safety plan is made with his son; the psychiatrist is told today.",
        "Depression is treated; at three months his memory scores are normal for his age.",
      ],
    },
    links: { moduleId: "lifespan", related: ["assess-history-older", "therapy-caregiver-dementia", "compare-delirium-dementia-depression"] },
    source: SRC,
    keywords: ["geropsychology", "ageing", "baltes", "soc", "selection optimisation compensation", "carstensen", "socioemotional selectivity", "fluid", "crystallised", "cognitive reserve", "late life depression", "pseudodementia", "elder abuse", "elderline", "14567", "caregiver burden", "zarit", "life review", "reminiscence"],
  },
];
