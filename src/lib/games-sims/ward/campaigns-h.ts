/**
 * Ward Week campaigns, set H: two more five-day stays, Monday to Friday,
 * with ward papers that change with earlier choices. A detox admission
 * where a missed seizure history on Tuesday matters on Thursday, and a
 * teenager's first psychosis where an abuse disclosure on Tuesday shapes
 * the rest of her stay. Original teaching stories; the player is a trainee
 * psychologist, so medicine questions go to the psychiatrist.
 */
import type { Campaign } from "./engine";
import { o, tags } from "./kit";

/* ------------------------------------------------------------- Ludhiana */
const gill: Campaign = {
  id: "wk-gill",
  tags: tags("Five days on a de-addiction ward", "substance", "Follow a man through alcohol detox: find the withdrawal history that matters, keep his wife safe, hold a line on discharge and plan relapse prevention."),
  title: "Five days on the detox ward",
  patient: "Harpreet Gill, 44, truck fleet owner",
  place: "De-addiction ward, medical college hospital, Ludhiana",
  blurb: "His wife brought him after he crashed a truck into the depot gate at 7 am. He wants a 'quick cleaning' and to be home by the weekend.",
  note: "Each day starts with the ward papers. What you find early can change what happens later.",
  start: { risk: 70, trust: 25, insight: 20, family: 35, adherence: 30 },
  chapters: [
    {
      id: "hg1",
      day: "Monday",
      title: "Monday · Admission",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Bed 12, Mr Harpreet Gill, 44. Independent (voluntary) admission for alcohol detox. Last drink 6 am yesterday.",
          "Tremor of both hands, sweating, pulse 108. Asked for 'one small peg to stop the shaking'.",
        ] },
        { kind: "round", from: "Consultant ward round", lines: [
          "Psychiatrist has started a withdrawal regimen, with thiamine given with or before glucose. Psychology: full drinking history, motivation, risk, collateral from wife.",
        ] },
      ],
      beats: [
        { text: "Harpreet laughs it off: 'Everyone in transport drinks, ji. I only need three days here.'" },
      ],
      decisions: [
        {
          id: "hg1a",
          kind: "assessment",
          skill: "substance:apply",
          prompt: "Your first session with him. Where do you start?",
          options: [
            o("a", "best", "A calm drinking history: how much, how long, morning drinking, and what happened each time he stopped.", "A full history, especially what happened when he stopped before, tells the team how dangerous this withdrawal may be.", { trust: 10, insight: 10 }, ["fullHistory"]),
            o("b", "ok", "Start with his goals for the business and family, and leave the drinking details for later in his stay.", "Building motivation helps, but the withdrawal history is needed now for safety.", { trust: 10 }),
            o("c", "poor", "Hand him a screening questionnaire on alcohol and collect it at the end of the day.", "A form misses the detail that matters: past withdrawal and what he has done when stopping.", { insight: 2 }),
            o("d", "harm", "Tell him plainly that he is an alcoholic and must accept it before you can help him.", "Labelling and confronting usually raises resistance and shuts the door on honest talk.", { trust: -15 }),
          ],
        },
        {
          id: "hg1b",
          kind: "family",
          skill: "substance:apply",
          prompt: "His wife Manpreet waits outside. What do you ask her?",
          options: [
            o("a", "best", "With his consent, ask about his pattern, any fits when he stopped before, and safety at home.", "Collateral often fills in withdrawal history and safety at home, which the patient may play down.", { family: 15, risk: -5 }, ["wifeAsked"]),
            o("b", "ok", "Ask how she is coping, listen to her worries, and tell her about the family support group on Thursdays.", "Kind and useful, but it misses the questions that shape safety on the ward and at home.", { family: 10 }),
            o("c", "poor", "Ask how many bottles he drinks a day and what brand, then send her home to rest for the night.", "Too narrow: the pattern, past withdrawal and safety matter as much as quantity.", { family: 3 }),
            o("d", "harm", "Tell her it is a private medical matter and that you cannot discuss him with family at all.", "Wrong: with consent, and when safety needs it, families can and should be asked.", { family: -15 }),
          ],
        },
      ],
    },
    {
      id: "hg2",
      day: "Tuesday",
      title: "Tuesday · A detail in passing",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Slept 3 hours. Tremor less. Pulse 96. Ate breakfast.",
          { text: "Wife told psychology yesterday: 'Last year when he stopped for Gurpurab, the next day he fell and shook all over.'", when: { flag: "wifeAsked" } },
        ] },
        { kind: "round", from: "Ward round", lines: [
          "Plan: reduce the withdrawal medicine faster from tomorrow as he is 'settling well'.",
        ] },
      ],
      beats: [
        { text: "In your session Harpreet says: 'Last time I stopped I fainted the next day. Doctor said low sugar. Nothing serious.'" },
      ],
      decisions: [
        {
          id: "hg2a",
          kind: "risk",
          skill: "substance:apply",
          prompt: "A 'faint' the day after he stopped before, and the medicine is about to be cut faster. What do you do?",
          options: [
            o("a", "best", "Ask what that 'faint' looked like and tell the psychiatrist today, before any cut.", "A past withdrawal seizure raises the risk of another; the team needs this before reducing treatment.", { risk: -20 }, ["caughtFits"]),
            o("b", "ok", "Note the faint carefully in your session record so the team can read it at tomorrow's round.", "Recorded, but tomorrow is when the dose is cut; the risk is now.", { risk: 5 }, ["missedFits"]),
            o("c", "poor", "Accept the low sugar explanation, since a doctor saw him at the time and checked it then.", "A collapse within a day or two of stopping is typical of a withdrawal seizure; it deserves a check.", { risk: 10 }, ["missedFits"]),
            o("d", "harm", "Tell the team he seems settled and support the plan to cut the medicine faster from tomorrow.", "Supporting a faster cut with a possible seizure history is dangerous.", { risk: 20 }, ["missedFits"]),
          ],
        },
        {
          id: "hg2b",
          kind: "psychoeducation",
          skill: "substance:apply",
          prompt: "He asks why he cannot just 'drink less' after this. What do you say?",
          options: [
            o("a", "best", "Ask what he makes of his own story: the failed attempts, morning drinking and the crash.", "Motivational interviewing draws out his own reasons; telling rarely works as well as asking.", { insight: 15, trust: 10 }),
            o("b", "ok", "Explain the effects of alcohol on the liver, heart and brain in simple words, with a leaflet.", "True and useful, but facts alone rarely shift someone who is not ready.", { insight: 5 }),
            o("c", "poor", "Tell him firmly that controlled drinking never works for anyone and he must stop for life.", "A lecture in absolute terms usually triggers argument.", { trust: -5 }),
          ],
        },
      ],
    },
    {
      id: "hg3",
      day: "Wednesday",
      title: "Wednesday · Family meeting",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Psychiatrist reviewed after psychology flagged a possible past withdrawal seizure: reduction kept slow, seizure precautions in place.", when: { flag: "caughtFits" } },
          { text: "Withdrawal medicine reduced faster from this morning as planned.", when: { flag: "missedFits" } },
          "Wife and elder son coming at 11 am.",
        ] },
        { kind: "family", from: "Family meeting notes (you are asked to lead)", lines: [
          "Present: Harpreet, wife Manpreet, son Jaskaran (19), ward nurse, you.",
          "Jaskaran: 'Papa broke the TV and pushed Mummy last month. I am scared to leave her alone with him.'",
        ] },
      ],
      beats: [
        { text: "Harpreet goes red. Manpreet looks at the floor." },
      ],
      decisions: [
        {
          id: "hg3a",
          kind: "family",
          skill: "substance:apply",
          prompt: "How do you handle what Jaskaran has said?",
          options: [
            o("a", "best", "Thank him, keep the meeting calm, and later see Manpreet alone about her safety and help on 181.", "Violence must be taken seriously and the partner seen alone, with 181 and the Protection Officer under the domestic violence law; the family plan has to include safety.", { family: 15, risk: -10 }, ["safetyPlan"]),
            o("b", "ok", "Acknowledge it gently and suggest the family talk it through at home once he is sober again.", "It is acknowledged, but safety is left to a home that has already had violence.", { family: 5 }),
            o("c", "poor", "Move the meeting back to the drinking, since the violence only happens when he has been drinking.", "Alcohol can fuel violence, but it does not remove the need to plan for safety.", { family: -5, risk: 5 }),
            o("d", "harm", "Ask Manpreet in front of everyone what she did that evening to make him so angry with her.", "Blaming the victim in front of the family puts her at more risk.", { family: -20, risk: 10 }),
          ],
        },
        {
          id: "hg3b",
          kind: "referral",
          skill: "substance:apply",
          prompt: "What support do you link the family to?",
          options: [
            o("a", "best", "A family group for relatives, the social worker, and a plan for who manages money for now.", "Family groups and practical steps reduce harm whatever he decides about drinking.", { family: 10, adherence: 5 }),
            o("b", "ok", "Give them the number of a local de-addiction centre to call in case he relapses after discharge.", "Helpful as a backup, but the family needs support now, not only after a relapse.", { family: 3 }),
            o("c", "poor", "Tell them there is little to offer families until he has stopped drinking for good himself.", "Families can be helped whether or not he stops.", { family: -5 }),
          ],
        },
      ],
    },
    {
      id: "hg4",
      day: "Thursday",
      title: "Thursday · The weekend question",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Quiet night on seizure precautions. No tremor. Asked for a book on recovery.", when: { flag: "caughtFits" } },
          { text: "3 am: generalised seizure lasting two minutes; head cut on the bed rail; doctor called; withdrawal medicine increased. Incident report filed.", when: { flag: "missedFits" } },
        ] },
        { kind: "team", from: "Team note", lines: [
          "Senior resident: 'He wants to leave Saturday for a contract. He is voluntary. Let him go with a prescription.'",
          "Ward nurse: 'He has had no plan for after discharge and his wife is frightened.'",
        ] },
      ],
      beats: [
        { text: "Harpreet: 'I have a big contract on Saturday. Sign me out, ji.'" },
        { text: "A bandage covers the cut on his forehead from the night. He is quieter now.", when: { flag: "missedFits" } },
      ],
      decisions: [
        {
          id: "hg4a",
          kind: "risk",
          skill: "substance:apply",
          prompt: "What do you say in the team discussion?",
          options: [
            o("a", "best", "He may leave as a voluntary patient; ask that discharge waits for a relapse plan and follow up.", "Respecting his choice while making sure a plan exists is safer than either forcing or rushing.", { risk: -10, adherence: 10 }, ["planned"]),
            o("b", "ok", "Say you are worried about home but leave the whole decision to the consultant to make.", "Honest, but your assessment of home and motivation is evidence the team needs.", { risk: 0 }),
            o("c", "poor", "Agree he can go on Saturday as long as he gives his word to come back the day he starts drinking again.", "A promise is not a plan, especially with a frightened family at home.", { risk: 10 }, ["rushed"]),
            o("d", "harm", "Suggest admitting him against his will for now so that he cannot leave for the contract.", "Voluntary patients with capacity can leave; involuntary admission needs grounds the law sets out.", { trust: -20, risk: 5 }, ["rushed"]),
          ],
        },
        {
          id: "hg4b",
          kind: "psychoeducation",
          skill: "substance:apply",
          prompt: "You work on relapse prevention with him. What goes in the plan?",
          options: [
            o("a", "best", "His high-risk times, like evenings with drivers, what he will do instead, who to call.", "A personal, specific plan with people and places he names is what holds up after discharge.", { insight: 10, adherence: 10 }),
            o("b", "ok", "A general leaflet on staying sober after detox, with helpline numbers on the back page.", "A backup, but too general to use on a hard evening.", { insight: 3 }),
            o("c", "poor", "Ask him to promise his wife, in front of you, that he will never drink alcohol again.", "A promise under pressure is not a plan.", { trust: -3 }),
          ],
        },
      ],
    },
    {
      id: "hg5",
      day: "Friday",
      title: "Friday · Going home",
      papers: [
        { kind: "handover", from: "Day nurse", lines: [
          { text: "Discharge planned for Saturday morning with follow up on Tuesday. Wife has agreed the safety plan.", when: { flag: "planned" } },
          { text: "Discharge for Saturday without a follow up date. Wife called asking what to do if he drinks.", when: { flag: "rushed" } },
        ] },
      ],
      beats: [
        { text: "It is your last day with Harpreet before discharge." },
      ],
      decisions: [
        {
          id: "hg5a",
          kind: "medicines",
          skill: "substance:pharm",
          prompt: "He asks whether a tablet could help him stay off alcohol. What do you do?",
          options: [
            o("a", "best", "Say some medicines can help prevent relapse, and ask the psychiatrist to see him today.", "Psychologists do not prescribe, but can explain options and make sure the right person discusses them.", { adherence: 15, insight: 5 }),
            o("b", "ok", "Tell him that is a question for the psychiatrist, to ask at his next follow up visit.", "Correct, but he leaves without knowing the option exists.", { adherence: 3 }),
            o("c", "harm", "Tell him he can buy a tablet from the chemist that makes people feel very sick if they drink.", "Self-medicating with an aversive drug is dangerous without medical supervision.", { risk: 15, adherence: -10 }),
          ],
        },
        {
          id: "hg5b",
          kind: "referral",
          skill: "substance:apply",
          prompt: "What follow up do you arrange?",
          options: [
            o("a", "best", "A call on Monday, a session on Tuesday, and a peer support group near his depot.", "The first days after detox carry the highest relapse risk; early, layered contact helps.", { risk: -10, adherence: 15 }),
            o("b", "poor", "A single follow up appointment with the psychiatrist in about a month from now, nothing sooner.", "Something, but it leaves the riskiest days uncovered.", { adherence: 5, risk: 5 }),
            o("c", "poor", "Ask him to come back to the ward or the clinic if he starts drinking again.", "People rarely return on their own once drinking restarts.", { adherence: -10 }),
          ],
        },
      ],
    },
  ],
  review: [
    { when: { flag: "fullHistory" }, good: true, text: "Monday: you took a full drinking history, including what happened when he stopped before." },
    { when: { flag: "wifeAsked" }, good: true, text: "Monday: his wife told you about a collapse the day after he stopped last year. That one sentence mattered every day after." },
    { when: { flag: "caughtFits" }, good: true, text: "Tuesday: you asked what the 'faint' really was and told the psychiatrist the same day. The reduction stayed slow and Thursday night was quiet." },
    { when: { flag: "missedFits" }, good: false, text: "Tuesday: the 'faint' the day after stopping waited for a round. The medicine was cut faster, and at 3 am on Thursday he had a seizure and cut his head. A collapse during past withdrawal must be passed on the same day." },
    { when: { flag: "safetyPlan" }, good: true, text: "Wednesday: you saw his wife alone and built safety into the family plan." },
    { when: { flag: "planned" }, good: true, text: "Thursday: you respected his right to leave and still made sure a plan existed." },
    { when: { flag: "rushed" }, good: false, text: "Thursday: discharge on a promise. By Friday his wife was calling to ask what to do if he drinks." },
  ],
  endings: [
    { min: 72, title: "Ninety days", text: "Harpreet signs his contract sober. He goes to the group near the depot and calls you before the first wedding season. Manpreet says the house is quiet in a good way." },
    { min: 50, title: "On and off", text: "Harpreet cuts down but drinks at contract parties. The family is safer but tired." },
    { min: 0, title: "The depot gate again", text: "Harpreet relapses within days and is readmitted after another crash. His family has stopped visiting." },
  ],
};

/* -------------------------------------------------------------- Bhopal */
const ananya: Campaign = {
  id: "wk-ananya",
  tags: tags("Five days on the ward with a teenager's first psychosis", "psychosis", "Follow a 17-year-old through her first psychosis: engage her and her parents, act on an abuse disclosure under the child protection law, and plan a safe return to school."),
  title: "Five days on the adolescent ward",
  patient: "Ananya Tiwari, 17, Class 12 student",
  place: "Child and adolescent psychiatry ward, medical college, Bhopal",
  blurb: "Admitted on Monday through the legal process for minors, after a month of hearing voices, not sleeping and refusing to go to coaching. Board exams start in a month.",
  note: "Each day starts with the ward papers. Something said in passing can change the rest of her stay.",
  start: { risk: 65, trust: 15, insight: 15, family: 40, adherence: 30 },
  chapters: [
    {
      id: "at1",
      day: "Monday",
      title: "Monday · Admission",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Bed 2, Ms Ananya Tiwari, 17. Admitted as a minor: her mother, as her nominated representative, applied; two professionals assessed her separately; the Review Board is told within 72 hours. Mother staying with her.",
          "Whispering to the wall; says a man's voice tells her she is dirty. Slept 2 hours. Ate a little.",
        ] },
        { kind: "round", from: "Consultant ward round", lines: [
          "First episode psychosis. Psychiatrist planning medicines after baseline tests. Psychology: rapport, mental state, risk, and the story of how it began.",
        ] },
      ],
      beats: [
        { text: "Ananya pulls the blanket over her head. 'Are you also with them?'" },
      ],
      decisions: [
        {
          id: "at1a",
          kind: "assessment",
          skill: "psychosis:apply",
          prompt: "How do you start with her?",
          options: [
            o("a", "best", "Sit at her level, say who you are, talk about what she likes, then ask about the voice.", "Low-threat, warm contact builds the trust a frightened teenager needs before talking about voices.", { trust: 15, risk: -5 }, ["rapport"]),
            o("b", "ok", "Ask her mother to give the full history while Ananya rests, and plan to see her tomorrow.", "Collateral matters, but she needs her own voice in her care from the start.", { family: 5 }),
            o("c", "poor", "Ask her straight away to list every symptom so that you can complete the assessment form.", "A fast list of questions to a frightened teenager closes her down.", { trust: -5 }),
            o("d", "harm", "Tell her kindly that the voice is not real and that she must try to stop listening to it.", "Arguing with the experience makes her feel disbelieved and alone.", { trust: -15 }),
          ],
        },
        {
          id: "at1b",
          kind: "risk",
          skill: "psychosis:risk",
          prompt: "What risks do you look for today?",
          options: [
            o("a", "best", "Suicide, what the voice tells her to do, running away, and whether anyone hurts her.", "Command voices, suicide, absconding and abuse are all real risks in a young person with first psychosis.", { risk: -15 }, ["askedHarm"]),
            o("b", "ok", "Suicidal thoughts only, as that is the main risk for a young person with a first psychosis.", "Important, but misses command voices, absconding and abuse.", { risk: -5 }),
            o("c", "poor", "Aggression towards staff and other patients, since she is suspicious of everyone around her.", "Aggression is less likely than self-harm and vulnerability here.", { risk: 5 }),
          ],
        },
      ],
    },
    {
      id: "at2",
      day: "Tuesday",
      title: "Tuesday · A name",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Slept 4 hours after medicine. Ate dinner. Drew in her notebook.",
          "Mother says the coaching tutor has phoned twice asking when she will be back.",
        ] },
      ],
      beats: [
        { text: "During your session Ananya draws a man with a book. Quietly: 'Sir at coaching... he touches me when the others leave. He said nobody will believe a mad girl.'" },
      ],
      decisions: [
        {
          id: "at2a",
          kind: "risk",
          skill: "child:apply",
          prompt: "A 17-year-old has told you a tutor touches her. What do you do?",
          options: [
            o("a", "best", "Believe her, say you must share it, tell the consultant and see it reported to police today.", "Under POCSO, sexual abuse of a child must be reported to the police; not reporting is an offence. She also needs to hear she is believed.", { trust: 15, risk: -20 }, ["reported"]),
            o("b", "poor", "Write it carefully in her notes and discuss it with your supervisor at tomorrow morning's team meeting.", "Recording is right, but under POCSO the report and her protection cannot wait for a meeting.", { risk: 5 }, ["delayed"]),
            o("c", "poor", "Wait until her psychosis settles, since what she says while unwell may not be reliable yet.", "Psychosis does not make a disclosure untrue; it must be acted on now.", { risk: 15, trust: -5 }, ["delayed"]),
            o("d", "harm", "Ask her detailed questions about what happened and when, to check whether it is really true.", "Detailed questioning can harm her and the investigation; listen, do not interrogate.", { trust: -10, risk: 10 }, ["delayed"]),
          ],
        },
        {
          id: "at2b",
          kind: "psychoeducation",
          skill: "psychosis:apply",
          prompt: "She asks, 'Am I mad? Will I give my boards?' What do you say?",
          options: [
            o("a", "best", "Say her brain is unwell, that this is treatable, and that you will plan the exams together.", "Hope with honest, plain words reduces shame and supports engagement.", { insight: 15, trust: 10 }),
            o("b", "ok", "Tell her not to think about exams for now and to focus only on getting better on the ward.", "Kind, but it brushes off what matters most to her.", { trust: 2 }),
            o("c", "poor", "Tell her honestly that she will almost certainly need to drop a year and sit the boards later.", "A firm prediction this early takes away hope and may be wrong.", { trust: -5, insight: -5 }),
          ],
        },
      ],
    },
    {
      id: "at3",
      day: "Wednesday",
      title: "Wednesday · Family meeting",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Police and a woman officer met Ananya with her mother and the consultant yesterday evening. Tutor barred from contact. Ananya cried, then slept 6 hours.", when: { flag: "reported" } },
          { text: "Ananya restless; asked twice whether 'Sir' knows where she is.", when: { flag: "delayed" } },
        ] },
        { kind: "family", from: "Family meeting notes (you are asked to lead)", lines: [
          "Present: Ananya, mother, father, ward nurse, you.",
          "Father: 'People will talk. My brother says take her to the baba in Ujjain, not these tablets.'",
        ] },
      ],
      beats: [
        { text: "Her father will not look at her. Her mother holds her hand." },
      ],
      decisions: [
        {
          id: "at3a",
          kind: "family",
          skill: "psychosis:apply",
          prompt: "How do you run the meeting?",
          options: [
            o("a", "best", "Explain psychosis plainly, say she is not to blame, and agree how prayer and treatment fit together.", "Respectful psychoeducation that removes blame and makes room for faith keeps the family on side.", { family: 20, adherence: 10 }, ["familyOn"]),
            o("b", "ok", "Let the parents talk freely and reassure them that she will be completely fine with treatment very soon.", "Warm, but the family leaves without understanding or a shared plan.", { family: 8 }),
            o("c", "poor", "Tell the father firmly that the baba is a fraud and that his brother is giving bad advice.", "Attacking their beliefs pushes the family away from treatment.", { family: -10 }),
            o("d", "harm", "Go over the abuse in detail with the father so he understands, while Ananya sits there.", "It exposes her and breaks her trust; details belong with the police and the consultant.", { trust: -20, family: -5 }),
          ],
        },
        {
          id: "at3b",
          kind: "referral",
          skill: "child:apply",
          prompt: "What support do you link her to?",
          options: [
            o("a", "best", "A support person through child protection, a counsellor for the abuse, and the school counsellor.", "Protection, trauma support and school planning together give her the best chance.", { risk: -5, family: 5, adherence: 5 }),
            o("b", "ok", "The school counsellor only, to sort out exam arrangements such as extra time and a reader for her.", "Useful, but she also needs protection and trauma support.", { adherence: 3 }),
            o("c", "poor", "Nothing more for now; links can be made after she is discharged and settled at home.", "Support needs to start now.", { risk: 5 }),
          ],
        },
      ],
    },
    {
      id: "at4",
      day: "Thursday",
      title: "Thursday · A visitor",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "A man saying he was her tutor came at visiting hour; security turned him away, as the ward had been told after the police report. Ananya was not told until the morning, with her mother present.", when: { flag: "reported" } },
          { text: "A man saying he was her tutor came at visiting hour and spoke to Ananya for five minutes before her mother returned. Since then she has been mute and hiding under the blanket; voices louder.", when: { flag: "delayed" } },
        ] },
        { kind: "team", from: "Team note", lines: [
          "Senior resident: 'Her parents want her home for exam preparation. Psychosis is settling. Discharge tomorrow?'",
          "Ward sister: 'She is still hearing the voice at night and sleeps only with her mother beside her.'",
        ] },
      ],
      beats: [
        { text: "Ananya is quiet, drawing again. 'Will I be safe at home?'", when: { flag: "reported" } },
        { text: "Ananya will not speak. Her mother is crying in the corridor.", when: { flag: "delayed" } },
      ],
      decisions: [
        {
          id: "at4a",
          kind: "risk",
          skill: "psychosis:apply",
          prompt: "What do you say about discharge?",
          options: [
            o("a", "best", "Say she is better but unwell at night, and suggest home leave with her mother first.", "A graded step tests safety at home and keeps the protection in place.", { risk: -10, adherence: 10 }, ["graded"]),
            o("b", "ok", "Agree with the sister and recommend that she stays on the ward longer without any home leave.", "Safe, but it ignores real progress and the family's wish to have her home.", { trust: -3 }),
            o("c", "poor", "Back discharge tomorrow so that she can go home and study for her board exams with her family.", "Too soon, with night voices and no protection or school plan.", { risk: 15 }, ["rushedHome"]),
          ],
        },
        {
          id: "at4b",
          kind: "medicines",
          skill: "antipsychotics:pharm",
          prompt: "Her mother asks whether the tablets will make Ananya 'dull' for exams. What do you say?",
          options: [
            o("a", "best", "Say sleepiness should be reported, and ask the psychiatrist to discuss dose and timing.", "Honest information and a route to the prescriber help adherence without the psychologist prescribing.", { adherence: 15 }),
            o("b", "ok", "Say the doctors know best and she should keep taking them exactly as written on the slip.", "True but dismissive; worries left unanswered often lead to stopping.", { adherence: 2 }),
            o("c", "harm", "Suggest she skips the tablets on exam days so she stays alert, and takes them on other days.", "Stopping and starting raises the risk of relapse.", { adherence: -20, risk: 10 }),
          ],
        },
      ],
    },
    {
      id: "at5",
      day: "Friday",
      title: "Friday · The plan",
      papers: [
        { kind: "handover", from: "Day nurse", lines: [
          { text: "Home leave yesterday evening went well. Slept 7 hours at home with her mother nearby. Returned smiling.", when: { flag: "graded" } },
          { text: "Discharge planned for today. Mother worried the tutor lives two lanes away.", when: { flag: "rushedHome" } },
        ] },
      ],
      beats: [
        { text: "It is the last day of your five days with Ananya." },
      ],
      decisions: [
        {
          id: "at5a",
          kind: "referral",
          skill: "psychosis:apply",
          prompt: "What follow up do you arrange?",
          options: [
            o("a", "best", "An early intervention follow up, regular sessions with you, and a written relapse plan.", "Early, joined-up follow up after a first psychosis lowers relapse and keeps her safe.", { risk: -10, adherence: 15 }),
            o("b", "poor", "A psychiatry follow up in about a month, and the family to call the ward if they are worried.", "A plan, but thin for a first psychosis and an abuse case.", { adherence: 5, risk: 5 }),
            o("c", "poor", "Tell the family to come back after the board exams are over, unless things get much worse.", "A gap of a month at the riskiest time.", { adherence: -10, risk: 10 }),
          ],
        },
        {
          id: "at5b",
          kind: "psychoeducation",
          skill: "psychosis:apply",
          prompt: "With Ananya and her mother, what do you write in her relapse plan?",
          options: [
            o("a", "best", "Her own early signs, like poor sleep or a louder voice, what helps, and who to call.", "A personal plan with her own words is the one she will use.", { insight: 15 }),
            o("b", "ok", "A general printed leaflet about psychosis and its warning signs, given to her mother.", "Useful but not personal.", { insight: 3 }),
            o("c", "poor", "Nothing written down for now, since her mother was there and will remember it.", "Plans that are not written down are often lost.", { insight: -5 }),
          ],
        },
      ],
    },
  ],
  review: [
    { when: { flag: "rapport" }, good: true, text: "Monday: you started gently and she let you in." },
    { when: { flag: "askedHarm" }, good: true, text: "Monday: you asked whether anyone was hurting her, which made Tuesday's disclosure possible." },
    { when: { flag: "reported" }, good: true, text: "Tuesday: you believed her and made sure it was reported to the police the same day. On Thursday the tutor was turned away at the gate." },
    { when: { flag: "delayed" }, good: false, text: "Tuesday: the disclosure waited. On Thursday the tutor walked onto the ward and she went mute. Under POCSO a child's disclosure is reported to the police the same day." },
    { when: { flag: "familyOn" }, good: true, text: "Wednesday: the family left without blame and with room for both prayer and treatment." },
    { when: { flag: "graded" }, good: true, text: "Thursday: home leave first, with protection in place, before discharge." },
    { when: { flag: "rushedHome" }, good: false, text: "Thursday: discharge for exams before she was ready, with the tutor two lanes away." },
  ],
  endings: [
    { min: 72, title: "Board exams, with a reader", text: "Ananya sits her boards with the extra time the school arranged. The case against the tutor goes ahead. She draws a sunrise for the ward nurses." },
    { min: 50, title: "Home, holding on", text: "Ananya is home and safer, but the voice returns on stressful nights and follow up is patchy." },
    { min: 0, title: "A second admission", text: "Ananya stops her tablets before the exams and is readmitted, frightened and silent. Her trust in adults is low." },
  ],
};

export const CAMPAIGNS_H: Campaign[] = [gill, ananya];
