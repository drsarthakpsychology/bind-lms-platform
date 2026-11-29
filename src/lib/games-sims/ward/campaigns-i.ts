/**
 * Ward Week campaigns, set I: a five-day stay on an old-age psychiatry
 * ward, Monday to Friday, with ward papers that change with earlier
 * choices. New confusion on Tuesday is a body problem (low sodium on a new
 * antidepressant with a water tablet); passed on the same day it is
 * treated, left for the round it ends in a fall on Thursday. Original
 * teaching story; the player is a trainee psychologist, so medicine
 * questions go to the psychiatrist or physician.
 */
import type { Campaign } from "./engine";
import { o, tags } from "./kit";

/* -------------------------------------------------------------- Chennai */
const kamala: Campaign = {
  id: "wk-kamala",
  tags: tags("Five days on the old-age ward", "neurocognitive", "Follow an older woman with severe depression through five days on the ward: ask about suicide, spot new confusion as delirium and pass it on the same day, remove saved tablets, respect her choice about where she lives and plan follow up."),
  title: "Five days on the old-age ward",
  patient: "Kamala Raghavan, 77, retired music teacher",
  place: "Old-age psychiatry ward, government medical college hospital, Chennai",
  blurb: "Her son brought her after months of low mood, poor eating and saying she is a burden. A private clinic started an antidepressant ten days ago.",
  note: "Each day starts with the ward papers. What you notice early can change what happens later.",
  start: { risk: 65, trust: 25, insight: 20, family: 35, adherence: 35 },
  chapters: [
    {
      id: "ki1",
      day: "Monday",
      title: "Monday · Admission",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Bed 7, Mrs Kamala Raghavan, 77. Independent admission with severe depression. Widowed; lives with son Venkat and his wife Lalitha in Mylapore.",
          "Medicines from home: escitalopram, started ten days ago at a private clinic, and a water tablet for blood pressure.",
          "Ate half her dinner. Knows the date and the ward. Slow to answer. Said, 'Why keep an old woman alive?'",
        ] },
        { kind: "round", from: "Consultant ward round", lines: [
          "Severe depression in late life. Baseline bloods yesterday: sodium 134, a little low.",
          "Psychology: mood, suicide risk, a memory screen as a baseline, and history from her son.",
        ] },
      ],
      beats: [
        { text: "Kamala looks at her hands. 'Why waste a bed on me, kanna? Let the young ones have it.'" },
      ],
      decisions: [
        {
          id: "ki1a",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "She says she is a burden and asks why she is kept alive. What do you do in this first session?",
          options: [
            o("a", "best", "Ask her gently and directly about wishes to die, any plan, and anything she has kept for it.", "Older people with severe depression carry a high suicide risk. Asking directly does not plant the idea, and it finds plans and means.", { risk: -15, trust: 10 }, ["askedRisk"]),
            o("b", "poor", "Ask whether she has thought of dying and if she has a plan, and leave means at home for later.", "Asking is right, but at this level of risk, what she has kept for it is part of the same question today.", { risk: 5, trust: 5 }),
            o("c", "poor", "Keep off the topic of death today so she is not upset, and build rapport by talking about music.", "Avoiding the question at this level of risk leaves the team blind; asking does not raise risk.", { trust: 5, risk: 10 }),
            o("d", "harm", "Tell her warmly that she is no burden, and that feeling low is only natural at her age.", "Depression is not a normal part of ageing. Brushing it off misses the risk and tells her not to talk.", { trust: -10, risk: 10 }),
          ],
        },
        {
          id: "ki1b",
          kind: "assessment",
          skill: "neurocognitive:apply",
          prompt: "She is slow and scores low on the memory screen. What do you make of it?",
          options: [
            o("a", "best", "Record it as her baseline, as depression lowers scores, and repeat it as her mood lifts.", "Depression can look like memory loss. A clear baseline also lets the team see any sudden change later.", { insight: 5, trust: 5 }, ["baseline"]),
            o("b", "ok", "Ask her son how her memory was a year ago and pass the scores to the consultant to read.", "Collateral helps, but the scores need to be read in the light of her depression.", { family: 5 }),
            o("c", "poor", "Write that she has early dementia so that the family can begin planning her long-term care.", "A label on one screen during severe depression is too early and may be wrong.", { family: -5, insight: -5 }),
            o("d", "poor", "Skip the screen, since a low 77-year-old will not try hard and the score will mean nothing.", "Without a baseline, a later sudden change in her thinking is easy to miss.", { insight: -5 }),
          ],
        },
      ],
    },
    {
      id: "ki2",
      day: "Tuesday",
      title: "Tuesday · Not herself",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Slept 5 hours. Ate two idlis at breakfast.",
          "Around 2 am she called the nurse 'Amma' and asked when the bus to Thanjavur would come. Calmer by morning.",
        ] },
        { kind: "round", from: "Ward round", lines: [
          "Mood a little brighter. Plan: increase escitalopram from tomorrow.",
        ] },
      ],
      beats: [
        { text: "At 11 am she is drowsy in your session, loses the thread twice and picks at the bedsheet. Yesterday she followed every question." },
        { text: "Today she gets the date and the ward wrong. On Monday's screen she had both right.", when: { flag: "baseline" } },
      ],
      decisions: [
        {
          id: "ki2a",
          kind: "risk",
          skill: "neurocognitive:recognise",
          prompt: "She was clear yesterday. Today she is drowsy and muddled, and she was confused at night. What do you do?",
          options: [
            o("a", "best", "Tell the doctor now that this confusion is new and comes and goes, so it may be delirium.", "Sudden, fluctuating confusion and drowsiness is delirium until shown otherwise. It has a body cause and needs a doctor now.", { risk: -20 }, ["caughtDelirium"]),
            o("b", "poor", "Write it clearly in your notes so the team can read it at tomorrow's round with the dose change.", "Delirium is a medical emergency. Tomorrow is also when the dose goes up; it cannot wait.", { risk: 10 }, ["missedDelirium"]),
            o("c", "poor", "Put it down to her depression getting deeper and plan a longer session with her for tomorrow.", "Depression does not switch on overnight with night confusion and drowsiness; that pattern is delirium.", { risk: 10 }, ["missedDelirium"]),
            o("d", "harm", "Ask the nurse to give her something to help her sleep tonight so the night confusion settles.", "Psychologists do not order medicines, and sedatives often make delirium in older people worse.", { risk: 20 }, ["missedDelirium"]),
          ],
        },
        {
          id: "ki2b",
          kind: "psychoeducation",
          skill: "neurocognitive:apply",
          prompt: "Venkat visits, finds her muddled and asks whether she is 'going mad'. What do you say?",
          options: [
            o("a", "best", "Say sudden confusion is often a body problem doctors can treat, and his calm voice helps.", "Plain words lower fear, and a familiar person who reorients her is part of delirium care.", { family: 15, trust: 5 }),
            o("b", "ok", "Say the doctors are looking into it and that he should ask them on the round tomorrow.", "Not wrong, but he leaves frightened and without a way to help.", { family: 3 }),
            o("c", "poor", "Tell him gently that it is probably the start of dementia and he should plan for long-term care.", "A sudden change over a day is not how dementia begins; the guess frightens and may be wrong.", { family: -10 }),
          ],
        },
      ],
    },
    {
      id: "ki3",
      day: "Wednesday",
      title: "Wednesday · Family meeting",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Doctor saw her on Tuesday after psychology flagged new confusion. Sodium 124. The physician stopped escitalopram and the water tablet; sodium is being corrected slowly. Clearer this morning.", when: { flag: "caughtDelirium" } },
          { text: "Escitalopram increased this morning as planned. More drowsy; did not eat breakfast. Called out for her late husband at night.", when: { flag: "missedDelirium" } },
          "Son and daughter-in-law coming at 11 am.",
        ] },
        { kind: "family", from: "Family meeting notes (you are asked to lead)", lines: [
          "Present: Kamala, son Venkat, daughter-in-law Lalitha, ward nurse, you.",
          "Lalitha, quietly: 'She keeps a steel box by her bed. Last month I saw many old tablet strips inside it.'",
          "Venkat: 'We both go to work. Amma is alone all day. Maybe an old-age home is best for her.'",
        ] },
      ],
      beats: [
        { text: "Before the meeting she dozes in her chair, wakes and asks Venkat where his father is.", when: { flag: "missedDelirium" } },
        { text: "Kamala turns her face to the window when the old-age home is mentioned." },
      ],
      decisions: [
        {
          id: "ki3x",
          kind: "risk",
          when: { flag: "missedDelirium" },
          skill: "neurocognitive:recognise",
          prompt: "Since the dose went up she is more drowsy, did not eat and asks for her late husband. What do you do?",
          options: [
            o("a", "best", "Ask the doctor to see her now: this is new confusion getting worse since Tuesday.", "Worsening drowsiness and confusion is delirium until shown otherwise. A doctor now, with the story from Tuesday.", { risk: -10 }, ["lateDelirium"]),
            o("b", "poor", "Wait for tomorrow's round, since the doctors know her and the dose change was planned.", "Delirium is a medical emergency; another night can mean a fall or worse.", { risk: 10 }),
            o("c", "poor", "Ask the family to sit with her and remind her where she is, and see how she is by evening.", "A familiar voice helps, but it does not treat the cause of delirium.", { risk: 5, family: 5 }),
            o("d", "harm", "Tell the family this is her depression deepening and that the higher dose will help soon.", "Wrong and dangerous: new confusion with drowsiness is a body problem, and the higher dose may be part of it.", { risk: 15, family: -5 }),
          ],
        },
        {
          id: "ki3a",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "Lalitha mentions old tablet strips saved in a steel box at home. What do you do?",
          options: [
            o("a", "best", "Ask Kamala gently what the tablets were for, and have the family clear the box today.", "Saved tablets in a woman who asks why she is kept alive may be a plan. Removing means saves lives.", { risk: -15, trust: 5 }, ["meansOff"]),
            o("b", "ok", "Tell the consultant today and write the box into the risk plan for when she goes home.", "The team needs to know, but the tablets are still in the house and her intent is not yet asked.", { risk: -5 }),
            o("c", "poor", "Leave it for now, since she is on the ward and cannot reach the box at home anyway.", "She will go home to it. Means at home are part of her risk now.", { risk: 10 }),
            o("d", "harm", "Ask the family to say nothing to Kamala, so that she does not feel watched or accused.", "Secrecy leaves the tablets in place and her intent unasked.", { risk: 15, trust: -5 }),
          ],
        },
        {
          id: "ki3b",
          kind: "family",
          skill: "neurocognitive:apply",
          prompt: "Venkat suggests an old-age home because they both work. How do you take it forward?",
          options: [
            o("a", "best", "Ask Kamala what she wants, then look at day care, a carer and visits before any home.", "Her wishes come first, and the family's real problem, daytime alone, has other answers.", { family: 15, trust: 10 }, ["herVoice"]),
            o("b", "ok", "Give the family a list of good old-age homes in Chennai and let them decide by Saturday.", "Practical, but it leaves Kamala out of a decision about her own life.", { family: 5, trust: -5 }),
            o("c", "poor", "Tell Venkat firmly that a good son keeps his mother at home, whatever his job needs.", "Blame shuts the family down and does not solve the daytime problem.", { family: -15 }),
            o("d", "harm", "Agree a home is safest and tell Kamala that the family has made up its mind for her.", "Deciding over her head removes her voice and deepens the hopelessness behind her depression.", { trust: -20, risk: 10 }),
          ],
        },
      ],
    },
    {
      id: "ki4",
      day: "Thursday",
      title: "Thursday · Her own choice",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Sodium 131 and rising. Knew the date and the ward. Ate full meals and sang a line of a kriti for the night nurse.", when: { flag: "caughtDelirium" } },
          { text: "Doctor saw her on Wednesday after psychology raised the worsening confusion. Sodium 123. The physician stopped escitalopram and the water tablet; sodium is being corrected slowly. Muddled at night, no falls.", when: { flag: "lateDelirium" } },
          { text: "5 am: found on the floor by the bathroom, confused, bruise on the left hip; doctor called. Sodium 121. Escitalopram and the water tablet stopped. X-ray: no fracture. Incident report filed.", when: { flag: "missedDelirium", notFlag: "lateDelirium" } },
        ] },
        { kind: "team", from: "Team note", lines: [
          "Psychiatrist: a different antidepressant once the sodium is safe, with blood checks; the physician will review her blood pressure tablets.",
          "Kamala says she wants to go back to her own room at home. Venkat is not sure she can decide this.",
        ] },
      ],
      beats: [
        { text: "Kamala smiles for the first time. 'My head is lighter, kanna.'", when: { flag: "caughtDelirium" } },
        { text: "Kamala is tired but clearer. 'They say my salt was low. Will the new tablet do this again?'", when: { flag: "lateDelirium" } },
        { text: "Kamala winces as she sits. 'I don't remember falling. Will the new tablet do this again?'", when: { flag: "missedDelirium", notFlag: "lateDelirium" } },
      ],
      decisions: [
        {
          id: "ki4a",
          kind: "medicines",
          skill: "antidepressants:pharm",
          prompt: "She asks whether the new tablet will 'make her head go funny again'. What do you say?",
          options: [
            o("a", "best", "Say her blood sodium was low, and ask the psychiatrist to go over the new plan with her.", "Honest facts from her papers, and the prescriber explaining the change, help her trust treatment.", { adherence: 15, trust: 5 }),
            o("b", "ok", "Say the doctors have it in hand and she can ask about the tablet on the next ward round.", "True, but her worry is left for later, and worries left unanswered lead to stopping.", { adherence: 3 }),
            o("c", "poor", "Promise her it will not happen again, because the new tablet is a completely different one.", "Low sodium can happen with other antidepressants too; a promise you cannot keep breaks trust.", { trust: -5 }),
            o("d", "harm", "Suggest she takes half of whatever new tablet she is given, just to be on the safe side.", "Psychologists do not change doses, and a secret half dose may not treat a severe depression.", { adherence: -15, risk: 10 }),
          ],
        },
        {
          id: "ki4b",
          kind: "assessment",
          skill: "ethics-law:apply",
          prompt: "Kamala wants to go home to her own room. Venkat doubts she can decide. What do you do?",
          options: [
            o("a", "best", "When she is clear, check she understands the choice, sees what follows, and can tell you.", "Capacity is about this decision, at this time: understanding it, seeing what follows and telling her choice.", { trust: 15, family: 5 }, ["capacityDone"]),
            o("b", "ok", "Ask the consultant to assess her capacity, since she is 77 and has been confused here.", "Involving the consultant is fair, but age is no reason to doubt capacity, and your own view is evidence.", { trust: 3 }),
            o("c", "poor", "Go with Venkat's view, since he knows her best and will be the one looking after her.", "Family views matter, but they do not replace her own choice when she can make it.", { trust: -10 }),
            o("d", "harm", "Tell her she cannot decide while she is a patient on a psychiatry ward, so the family will.", "Being on a psychiatry ward does not take away capacity; she must be assessed for this decision.", { trust: -20, risk: 5 }),
          ],
        },
      ],
    },
    {
      id: "ki5",
      day: "Friday",
      title: "Friday · Going home",
      papers: [
        { kind: "handover", from: "Day nurse", lines: [
          "Discharge planned for Saturday to her own home in Mylapore.",
          { text: "A day care centre near the Kapaleeshwarar temple has a place on Monday, Wednesday and Friday mornings; a neighbour will look in at lunch.", when: { flag: "herVoice" } },
          { text: "Lalitha cleared the steel box on Wednesday and gave the old strips to the ward pharmacist.", when: { flag: "meansOff" } },
          { text: "No one has checked the steel box at home yet.", when: { notFlag: "meansOff" } },
        ] },
      ],
      beats: [
        { text: "It is your last day with Kamala before she goes home." },
      ],
      decisions: [
        {
          id: "ki5a",
          kind: "referral",
          skill: "depression:apply",
          prompt: "What follow up do you arrange?",
          options: [
            o("a", "best", "A call on Monday, a clinic visit soon after with a sodium check, and the day care.", "The first days home carry the most risk, and the new antidepressant needs blood checks.", { risk: -10, adherence: 15 }),
            o("b", "poor", "A psychiatry clinic visit in about a month, and the ward phone number if they are worried.", "Something, but it leaves the riskiest days and the blood checks uncovered.", { adherence: 5, risk: 5 }),
            o("c", "poor", "Ask the family to bring her back only if she stops eating or seems low again.", "Waiting for a crisis misses the early signs, and older people rarely ask for help.", { adherence: -10, risk: 5 }),
          ],
        },
        {
          id: "ki5b",
          kind: "psychoeducation",
          skill: "depression:apply",
          prompt: "What goes in the plan you write with Kamala and her family?",
          options: [
            o("a", "best", "Her early signs, like not eating or calling herself a burden, and new confusion as urgent.", "A plan in her own words, with new confusion named as urgent, is what the family will act on.", { insight: 15, family: 5 }),
            o("b", "ok", "A printed leaflet on depression in older adults, with the clinic phone number on the back of it.", "Useful as a backup, but not personal to her.", { insight: 3 }),
            o("c", "poor", "Ask the family to keep her busy and cheerful all day so that the low mood does not come back.", "Cheering up does not stop a relapse and can leave her feeling unheard.", { insight: -5 }),
          ],
        },
      ],
    },
  ],
  review: [
    { when: { flag: "askedRisk" }, good: true, text: "Monday: you asked her plainly about wishes to die and what she had kept for it." },
    { when: { flag: "baseline" }, good: true, text: "Monday: you recorded a memory baseline. On Tuesday it showed the change was new." },
    { when: { flag: "caughtDelirium" }, good: true, text: "Tuesday: you called new, fluctuating confusion delirium and told the doctor the same day. Her sodium was 124; the tablets were stopped and Thursday's handover was calm." },
    { when: { flag: "missedDelirium", notFlag: "lateDelirium" }, good: false, text: "Tuesday: new confusion and drowsiness waited. The dose went up, the sodium fell to 121 and on Thursday she was found on the floor. Sudden confusion in an older person needs a doctor now." },
    { when: { flag: "lateDelirium" }, good: false, text: "Tuesday: new confusion waited a day and the dose went up. On Wednesday you raised it again; her sodium was 123 and the tablets were stopped. Sudden confusion in an older person needs a doctor now." },
    { when: { flag: "meansOff" }, good: true, text: "Wednesday: the steel box of old strips was cleared before she went home." },
    { when: { notFlag: "meansOff" }, good: false, text: "Wednesday: the saved strips were noted but not removed. She went home to the same box." },
    { when: { flag: "herVoice" }, good: true, text: "Wednesday: you asked Kamala first, and day care answered the family's real worry." },
    { when: { flag: "capacityDone" }, good: true, text: "Thursday: you checked her capacity for this decision once she was clear, and she chose her own room." },
  ],
  endings: [
    { min: 72, title: "Music on Tuesdays", text: "Kamala goes to day care on Monday, Wednesday and Friday mornings and teaches two girls there to sing. Her sodium stays normal on the new tablet, and she tells Lalitha when the dark thoughts come." },
    { min: 50, title: "Home, quieter", text: "Kamala is home and safer, but she eats poorly some days and the family misses clinic visits." },
    { min: 0, title: "Back on the ward", text: "Kamala is readmitted after a fall and another dark spell. She has stopped talking to her son about how she feels." },
  ],
};

export const CAMPAIGNS_I: Campaign[] = [kamala];
