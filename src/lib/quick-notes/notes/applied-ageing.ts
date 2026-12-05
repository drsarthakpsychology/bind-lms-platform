import type { QuickNote, Source } from "../types";

/** Geropsychology: ageing well, therapy adapted for late life, and elder abuse, in India. */
const SRC: Source = { basis: ["Textbook"], checkedBy: "Applied fields builder, against named sources", checkedOn: "2026-11-29", clinician: "pending" };

export const APPLIED_AGEING: QuickNote[] = [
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
      "New confusion after a new medicine or an infection goes to a doctor now; psychologists never change medicines",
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
  {
    id: "therapy-older-adults",
    type: "therapy",
    title: "Therapy with older adults: adapting CBT, life review and cognitive stimulation",
    aka: ["Geriatric counselling", "CBT for older adults", "Reminiscence therapy", "Life review", "Cognitive stimulation therapy", "Late-life depression therapy"],
    topic: "older",
    oneLine: "The same therapies work in late life when pace, senses, memory, illness and family are built into the plan.",
    usedFor: ["Late-life depression and anxiety", "Grief, loneliness and role loss after retirement or widowhood", "Mild to moderate dementia (group cognitive stimulation)", "Adjustment to chronic illness"],
    model: "Losses and illness cut activity and meaning; worry and low mood follow; adapted therapy restores activity, meaning and coping.",
    steps: ["Check hearing, vision, pain and medicines before the first session", "Agree goals with the person, then with family if the person agrees", "Slow the pace; one idea per session; write a summary in large print", "Use behavioural activation and problem solving first; add thought work if memory allows", "Use reminiscence or life review to find meaning and strengths", "Plan for illness and low-energy days", "Review mood each month and screen for suicide risk"],
    techniques: [
      { name: "Memory aids", what: "Written homework, a notebook, phone reminders, a family helper" },
      { name: "Reminiscence", what: "Recalling good memories with photos, songs, objects; lifts mood and connection" },
      { name: "Life review", what: "A structured look back at the whole life, to make peace with it" },
      { name: "Problem-solving therapy", what: "Good evidence in late-life depression; practical and short" },
      { name: "Cognitive stimulation", what: "Group themed activities and talk that exercise thinking in mild to moderate dementia" },
    ],
    session: "Often shorter sessions, sometimes at home or by phone",
    notFor: ["Sudden confusion: think delirium and send to a doctor first", "Severe depression with not eating or high risk: medical review first"],
    soundsLike: ["'Let me write down what we agreed, so it is with you this week.'", "'Tell me about a time in your life you were proud of.'", "'What used to give your day shape before you retired?'"],
    india: ["Joint families can help with homework, or speak over the person: see them alone too", "Faith, bhajans and temple or mosque visits are good activity choices if valued", "Children abroad: plan video calls as part of the activity schedule"],
    more: [
      { title: "Common confusion", points: ["Older adults benefit from therapy as much as younger adults", "Reminiscence is not living in the past; it builds identity and mood now", "Memory complaints in therapy may be depression, not dementia: screen both"] },
    ],
    example: {
      title: "Mrs Iyer, 72, after her husband died",
      lines: [
        "Retired teacher in Chennai; low and withdrawn for six months; hearing aid unused",
        "First step: the hearing aid is fixed; sessions are slow, with a written summary",
        "Activity plan: morning walk with a neighbour, teaching Carnatic songs to a grandniece",
        "Life review over four sessions: her teaching years and her marriage",
        "At three months her PHQ-9 falls from 16 to 7 and she rejoins her music group",
      ],
    },
    links: { moduleId: "lifespan", related: ["theory-ageing-well", "therapy-behavioural-activation", "therapy-problem-solving", "therapy-caregiver-dementia"] },
    source: SRC,
    keywords: ["older adults", "geriatric", "cbt adaptation", "reminiscence", "life review", "butler", "cognitive stimulation", "late life depression", "hearing"],
  },
  {
    id: "assess-elder-abuse",
    type: "assessment",
    title: "Elder abuse: signs, questions and help in India",
    aka: ["Elder abuse", "Abuse of older adults", "Elder neglect", "Senior citizens act", "Maintenance tribunal", "Elderline"],
    topic: "law",
    oneLine: "Older people are hurt, neglected or robbed, often by family; ask alone, plan for safety, and know the helpline and maintenance tribunal.",
    measures: "Signs of abuse of older adults and the routes to help",
    measuresLabel: "Covers",
    tables: [
      {
        title: "Types and signs",
        table: {
          head: ["Type", "Signs"],
          rows: [
            ["Physical", "Bruises or fractures that do not fit the story, fear of a carer"],
            ["Emotional", "Insults, threats, isolation; the person seems scared or withdrawn"],
            ["Financial", "Pension taken, property signed over under pressure, sudden lack of money"],
            ["Neglect", "Unwashed, underfed, missed medicines, left alone for long"],
            ["Sexual", "Injury, infection or fear around intimate care"],
            ["Abandonment", "Left at a hospital, temple or station"],
          ],
        },
      },
    ],
    sections: [
      { title: "Ask", steps: true, points: ["See the person alone, without the carer", "'Do you feel safe at home? Has anyone hurt you or taken your money?'", "'Who handles your pension and papers? Do you agree with how it is used?'", "Check capacity for the decisions in question; respect their choice if they have it"] },
      { title: "Help", points: ["Elderline 14567 for advice and rescue; 112 in an emergency", "The senior citizens maintenance law lets parents and senior citizens claim maintenance from children or heirs through a tribunal", "Under the same law, abandoning a senior citizen is an offence", "A property gift made on the promise of care can be challenged if the care is not given", "Old age homes, day care and district social welfare offices"] },
    ],
    useWhen: ["Unexplained injuries, weight loss, fear of a family member, or money problems in an older patient"],
    cautions: ["Shame and dependence keep many silent: ask more than once", "Carers under strain may abuse without meaning to: support the carer while protecting the person", "Record injuries and words exactly"],
    more: [
      { title: "Common confusion", points: ["Elder abuse is not only physical; financial abuse is very common", "A family member who manages money is not always abusing; ask whether the person agrees", "An older adult with capacity can refuse help; keep the door open"] },
    ],
    example: {
      title: "Mr Sharma, 81, and his pension",
      lines: [
        "Brought by his son for 'forgetfulness'; seen alone, he says his son keeps his ATM card and pension",
        "He eats once a day and has not been allowed to visit his daughter",
        "Memory screen is near normal for his age; he understands his money and wants it back",
        "With his consent, the psychologist calls Elderline and informs the team social worker",
        "He chooses to stay with his daughter while the maintenance claim goes ahead",
      ],
    },
    links: { moduleId: "lifespan", related: ["theory-ageing-well", "assess-law-domestic-violence", "assess-history-older"] },
    source: SRC,
    keywords: ["elder abuse", "neglect", "financial abuse", "elderline", "14567", "maintenance tribunal", "senior citizens act", "abandonment"],
  },
];
