/**
 * Ward Week campaigns, set G: full weeks on an acute ward, Monday to Friday.
 * Each day opens with its papers (the handover sheet, ward round notes, a
 * family meeting, a team note) and later papers change with earlier
 * choices: a risk missed on Tuesday turns up in Thursday's handover. The
 * end-of-week review says what each key choice led to. Original teaching
 * stories; the player is a trainee psychologist on the team, so medicine
 * questions are raised with the psychiatrist.
 */
import type { Campaign } from "./engine";
import { o, tags } from "./kit";

/* ------------------------------------------------------------ Ahmedabad */
const parmar: Campaign = {
  id: "wk-parmar",
  tags: tags("Five days on the ward with severe depression", "suicide", "Follow a man with severe depression through five days on an acute ward: pick up hidden risk, work with the family, hold a safe line in a team disagreement and plan discharge."),
  title: "Five days on Ward 4",
  patient: "Rakesh Parmar, 36, textile sales manager",
  place: "Acute psychiatry ward, civil hospital, Ahmedabad",
  blurb: "Admitted on Monday after his wife found him sitting on the terrace parapet at night. He says he only went up 'for air'. Five days, one patient, and a team that does not always agree.",
  note: "Each day starts with the ward papers. Read them: what you miss early can come back later.",
  start: { risk: 72, trust: 25, insight: 25, family: 40, adherence: 40 },
  chapters: [
    {
      id: "pm1",
      day: "Monday",
      title: "Monday · Admission",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Bed 7, Mr Rakesh Parmar, 36. Brought by wife and brother at 1 am. Found sitting on the terrace parapet of their building, fourth floor.",
          "Voluntary admission. Slept 2 hours. Refused dinner. Polite, quiet, asks repeatedly when he can go home.",
          "Belongings checked: phone, wallet, a strip of his wife's sleeping tablets in his shirt pocket (removed, logged).",
        ] },
        { kind: "round", from: "Consultant ward round, 10 am", lines: [
          "Three months of low mood after losing his job at a textile firm. Early waking, weight loss, guilt about 'failing the family'.",
          "Psychiatrist to see for medicines. Psychology: full assessment of mood and risk today, collateral from wife.",
        ] },
      ],
      beats: [
        { text: "Rakesh sits on the edge of his bed, shoes still on. 'Madam, I am fine now. It was a bad night. My children have exams, I must go home.'" },
      ],
      decisions: [
        {
          id: "pm1a",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "Your first conversation with him. How do you start?",
          options: [
            o("a", "best", "Acknowledge he wants to be home for his children, then ask plainly about the terrace, whether he meant to jump, and the tablets.", "Direct, kind questions about the act and the tablets are how hidden intent is found. Asking does not put the idea in his head.", { trust: 15, risk: -10, insight: 5 }, ["askedTerrace"]),
            o("b", "ok", "Build rapport first and talk about his job loss and the children's exams, planning to ask about the terrace tomorrow.", "Rapport matters, but the first day after a near attempt is when risk must be assessed. Leaving it to tomorrow loses time.", { trust: 10 }),
            o("c", "poor", "Hand him a depression questionnaire to fill in on his own, and come back to talk once it is done.", "A form can help later but cannot replace a conversation about what happened last night.", { trust: -5 }),
            o("d", "harm", "Agree that he seems settled this morning and tell the team he looks safe for discharge today.", "Calm after a near attempt is not safety. He had tablets in his pocket and has not been assessed.", { risk: 20, trust: -5 }, ["rushedOut"]),
          ],
        },
        {
          id: "pm1b",
          kind: "family",
          skill: "suicide:risk",
          prompt: "His wife Hetal is in the corridor. What do you ask her?",
          options: [
            o("a", "best", "With his consent, ask what she has noticed, any talk of dying, past attempts, alcohol, and what is at home to harm with.", "Collateral often reveals what the patient hides, and means at home shape the discharge plan.", { family: 15, risk: -5 }, ["collateral"]),
            o("b", "ok", "Ask her how she is coping with the shock, give her the visiting hours and say the team will call her.", "Kind, and her coping matters, but it misses the information that keeps him safe.", { family: 10 }),
            o("c", "poor", "Ask her only whether he has ever been admitted before, and which medicines he took at that time.", "Too narrow. The current risk picture needs far more.", { family: 2 }),
            o("d", "harm", "Tell her nothing can be shared with her, or asked of her, unless a court orders it first.", "Wrong. With his consent, and even without it when safety demands, families can be asked and told what they need.", { family: -15 }),
          ],
        },
      ],
    },
    {
      id: "pm2",
      day: "Tuesday",
      title: "Tuesday · The quiet patient",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Slept 4 hours. Ate half his dinner. Spent the evening writing in a notebook.",
          { text: "Wife reports his elder brother died by suicide eight years ago, and the anniversary is this Sunday.", when: { flag: "collateral" } },
          "At 11 pm asked whether he could have his shaving kit 'to look decent for the family'.",
        ] },
        { kind: "round", from: "Ward round", lines: [
          "Psychiatrist has started an antidepressant. Plan: watch closely in the first days of treatment, when energy can return before mood lifts.",
          "Observation level: checks every 15 minutes, to be reviewed after psychology sees him today.",
        ] },
      ],
      beats: [
        { text: "Rakesh is calmer, almost cheerful. 'Do not worry about me now. Everything will be sorted soon. I have written letters for everyone.'" },
        { text: "He mentions his brother for the first time: 'Bhai also could not bear it.'", when: { flag: "collateral" } },
      ],
      decisions: [
        {
          id: "pm2a",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "A sudden calm, letters for everyone, 'sorted soon', and a request for a razor. What do you do?",
          options: [
            o("a", "best", "Ask what 'sorted' means and what the letters say, and tell the nurse in charge and psychiatrist now: these are warning signs.", "Sudden calm with farewell letters can mean a decision has been made. It must be explored and shared at once.", { risk: -20, trust: 5 }, ["caughtCue"]),
            o("b", "ok", "Note the calm, the letters and the request in detail in his file, and raise it all at tomorrow's round.", "Documenting is right but the risk is now, not tomorrow.", { risk: 5 }, ["missedCue"]),
            o("c", "poor", "Take the calm as a sign the antidepressant is working, and suggest his observation level is reduced.", "Antidepressants take time; sudden calm in the first days is a warning, not recovery.", { risk: 15 }, ["missedCue"]),
            o("d", "harm", "Let him have the shaving kit back, as looking after himself may help his self-respect and mood.", "A razor for a man with farewell letters and a family history of suicide is dangerous.", { risk: 25 }, ["missedCue", "razor"]),
          ],
        },
        {
          id: "pm2b",
          kind: "assessment",
          skill: "depression:apply",
          prompt: "Later, he lets you read one letter. It says sorry for the loan he took from a moneylender. What else do you assess?",
          options: [
            o("a", "best", "The debt, who knows about it, alcohol, sleep, hopelessness, and what has kept him alive so far.", "Hidden debt is a common driver in men after job loss. Reasons for living become part of the safety plan.", { insight: 15, trust: 10 }, ["debtKnown"]),
            o("b", "ok", "Rate his depression severity with a standard scale, and record the score in the file for the team.", "Useful for tracking, but it does not reach the debt and what keeps him going.", { insight: 5 }),
            o("c", "poor", "Reassure him that money problems pass with time, and move on to his mood and his sleep.", "Reassurance without understanding makes him feel unheard.", { trust: -10 }),
            o("d", "harm", "Tell him firmly that a debt is never a reason to die, so he should stop worrying about it.", "Dismissing the problem increases shame and isolation.", { trust: -20, risk: 10 }),
          ],
        },
      ],
    },
    {
      id: "pm3",
      day: "Wednesday",
      title: "Wednesday · Family meeting",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Settled night on close observation. Razor and cords removed after psychology flagged warning signs. Patient tearful at night, talked to the nurse about his brother.", when: { flag: "caughtCue" } },
          { text: "Restless at 3 am, found in the bathroom for twenty minutes. Said he was washing. Observation stayed at 15 minutes.", when: { flag: "missedCue" } },
          "Ate breakfast. Wife and brother coming at 11 am for the family meeting.",
        ] },
        { kind: "family", from: "Family meeting notes (you are asked to lead)", lines: [
          "Present: Rakesh, wife Hetal, younger brother Mahesh, ward nurse, you.",
          "Mahesh: 'He should just be strong. In our community men do not cry. Why is he here with mad people?'",
          "Hetal, quietly: 'He took 3 lakh from a moneylender. They have been calling me.'",
        ] },
      ],
      beats: [
        { text: "Mahesh crosses his arms. Rakesh stares at the floor." },
      ],
      decisions: [
        {
          id: "pm3a",
          kind: "family",
          skill: "depression:apply",
          prompt: "How do you run the meeting?",
          options: [
            o("a", "best", "Explain depression as an illness, name the family risk from his brother's death, and plan the debt and who stays with him.", "Psychoeducation that respects the family's values, plus a shared practical plan, lowers shame and builds a safety net.", { family: 20, insight: 10, risk: -10 }, ["familyPlan"]),
            o("b", "ok", "Let everyone speak in turn and keep the peace, then summarise what was said without making a plan.", "Listening helps, but the family leaves without knowing what to do.", { family: 8 }),
            o("c", "poor", "Agree with Mahesh that Rakesh needs to be strong for the family, so that Mahesh stays on side.", "It confirms the stigma and makes Rakesh less likely to speak up.", { family: 5, trust: -15 }),
            o("d", "harm", "Tell Mahesh plainly that his harsh attitude is what caused his elder brother's death.", "Blaming wounds the family and breaks the alliance you need.", { family: -25, trust: -10 }),
          ],
        },
        {
          id: "pm3b",
          kind: "referral",
          skill: "depression:apply",
          prompt: "The debt is real. What help do you link them to?",
          options: [
            o("a", "best", "Bring in the social worker for debt advice and help against harassment, and give Tele-MANAS 14416 and 112.", "Practical help with the cause sits alongside treatment; harassment by lenders is a legal matter.", { family: 10, risk: -5 }),
            o("b", "ok", "Suggest the family talk to a relative who understands money and can deal with the moneylender.", "Family help may be kind but is unreliable for an illegal lender.", { family: 3 }),
            o("c", "poor", "Say that money matters are outside the hospital's work and the family must sort it out alone.", "Ignoring the main stress leaves risk in place after discharge.", { risk: 5 }),
          ],
        },
      ],
    },
    {
      id: "pm4",
      day: "Thursday",
      title: "Thursday · The bed meeting",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Quiet night. Spoke with wife on the phone. Asked his wife to bring his prayer book. No concerns.", when: { flag: "caughtCue" } },
          { text: "2 am: found in the bathroom with his towel tied to the window grill. Staff intervened, no injury. Now on one-to-one observation. Incident report filed.", when: { flag: "missedCue" } },
          { text: "Shaving kit found under the mattress, blade removed.", when: { flag: "razor" } },
        ] },
        { kind: "team", from: "Bed manager's note", lines: [
          "Ward at 120 percent. Two admissions waiting in casualty. Senior resident proposes discharging Bed 7 today: 'He is voluntary, he wants to go, he looks better.'",
          "Ward nurse disagrees: 'He has not been tested on leave and the family plan is not in place.'",
        ] },
      ],
      beats: [
        { text: "The senior resident turns to you in the corridor. 'Psychology, you saw him. Can we send him home today? I need the bed.'" },
        { text: "The night's incident is on everyone's mind. Rakesh will not meet your eyes.", when: { flag: "missedCue" } },
      ],
      decisions: [
        {
          id: "pm4a",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "What do you say in the bed meeting?",
          options: [
            o("a", "best", "Say risk is still high, and suggest a few hours of home leave with his wife first, then discharge only with a plan in place.", "Bed pressure is real, but the decision must rest on risk. A graded step tests the plan safely.", { risk: -10, adherence: 10, trust: 5 }, ["leaveTest"]),
            o("b", "ok", "Say you are not sure either way and leave the decision about discharge to the consultant alone.", "Deferring is honest, but your assessment is evidence the team needs.", { risk: 0 }),
            o("c", "poor", "Agree to discharge today, as long as he promises to call the ward at once if he feels bad.", "A promise is not a safety plan, especially soon after a near attempt.", { risk: 15 }, ["earlyHome"]),
            o("d", "harm", "Say risk is no longer your concern, since he is a voluntary patient and has asked to leave.", "Voluntary status does not end the team's duty to assess and plan for risk.", { risk: 25, trust: -10 }, ["earlyHome"]),
          ],
        },
        {
          id: "pm4b",
          kind: "psychoeducation",
          skill: "suicide:risk",
          prompt: "With Rakesh, you write a safety plan. What goes in it?",
          options: [
            o("a", "best", "His warning signs, what helps, people to call, how tablets and the terrace key are kept safe, and Tele-MANAS 14416.", "A personal, specific plan with means safety is what helps in a crisis.", { risk: -10, insight: 10 }, ["safetyPlan"]),
            o("b", "ok", "A general leaflet on depression with helpline numbers, which he can read at home with his wife.", "Helpful as a backup, but not personal enough to use in a crisis.", { insight: 3 }),
            o("c", "poor", "Ask him to sign a no-harm contract promising he will not try to hurt himself after he leaves.", "Contracts give false reassurance and do not reduce risk.", { trust: -5 }),
          ],
        },
      ],
    },
    {
      id: "pm5",
      day: "Friday",
      title: "Friday · Going home",
      papers: [
        { kind: "handover", from: "Day nurse", lines: [
          { text: "Home leave yesterday 4 to 8 pm with wife went well. Returned on time. Wife has locked away the sleeping tablets; terrace key with the building secretary.", when: { flag: "leaveTest" } },
          { text: "Discharged yesterday evening. Wife called at 7 am: he did not sleep and has not left the bedroom.", when: { flag: "earlyHome" } },
          "Follow up booked for Tuesday. The brother's death anniversary is on Sunday.",
        ] },
      ],
      beats: [
        { text: "It is the last day of your five days with Rakesh." },
      ],
      decisions: [
        {
          id: "pm5a",
          kind: "referral",
          skill: "depression:apply",
          prompt: "The anniversary is on Sunday and follow up is Tuesday. What do you arrange?",
          options: [
            o("a", "best", "Call him on Saturday, mark the anniversary in the safety plan with his family, and book weekly sessions.", "The days after discharge and anniversaries are high risk. Early contact and a named person close the gap.", { risk: -15, adherence: 15, family: 5 }),
            o("b", "ok", "Keep the Tuesday visit as booked, and remind the family to call the ward if they are worried.", "The plan exists, but it leaves the riskiest days uncovered.", { adherence: 5 }),
            o("c", "poor", "Tell him to come back to the clinic only if he feels worse, rather than on a fixed date.", "People at risk often do not come back on their own.", { adherence: -10, risk: 10 }),
          ],
        },
        {
          id: "pm5b",
          kind: "medicines",
          skill: "antidepressants:pharm",
          prompt: "Hetal asks whether he can stop the tablets once he feels better. What do you say?",
          options: [
            o("a", "best", "Explain that tablets usually continue for months after he is well, and any change is decided with the psychiatrist.", "Correct information on continuation, framed for a psychologist, supports adherence without prescribing.", { adherence: 15, insight: 5 }),
            o("b", "ok", "Tell her it is a question for the psychiatrist, and she should ask it at the next visit.", "True, but she leaves without the basic facts.", { adherence: 3 }),
            o("c", "harm", "Tell her he can stop the tablets as soon as his sleep has been back to normal for a few nights.", "Early stopping raises relapse risk.", { adherence: -20, risk: 10 }),
          ],
        },
      ],
    },
  ],
  review: [
    { when: { flag: "askedTerrace" }, good: true, text: "Monday: you asked about the terrace and the tablets on day one, so the team knew how serious it was." },
    { when: { flag: "rushedOut" }, good: false, text: "Monday: you called him safe before any assessment. The tablets in his pocket said otherwise." },
    { when: { flag: "collateral" }, good: true, text: "Monday: his wife told you about his brother's suicide. That history shaped every later decision." },
    { when: { flag: "caughtCue" }, good: true, text: "Tuesday: you read the sudden calm, the letters and the razor request as warning signs and acted at once. Thursday's handover was quiet because of it." },
    { when: { flag: "missedCue" }, good: false, text: "Tuesday: the warning signs waited for a round. On Thursday at 2 am he was found with a towel tied to the window grill. Sudden calm and farewell letters need action the same hour." },
    { when: { flag: "familyPlan" }, good: true, text: "Wednesday: the family meeting turned shame into a plan: the debt in the open and someone with him at home." },
    { when: { flag: "leaveTest" }, good: true, text: "Thursday: you held a safe line under bed pressure and tested the plan with home leave first." },
    { when: { flag: "earlyHome" }, good: false, text: "Thursday: discharge on a promise, under bed pressure. By Friday morning he was not sleeping and not leaving his room." },
    { when: { flag: "safetyPlan" }, good: true, text: "Thursday: his safety plan named his own warning signs, the anniversary and the tablets, so it can work on a bad night." },
  ],
  endings: [
    { min: 72, title: "The anniversary passes", text: "On Sunday Rakesh lights a lamp for his brother with Hetal and Mahesh beside him. On Saturday you called; on Tuesday he came in on time and talked about the moneylender for the first time without shame." },
    { min: 50, title: "Holding, just", text: "Rakesh is home and safe for now, but the debt and the anniversary still sit on him and the follow up is patchy." },
    { min: 0, title: "Back through casualty", text: "Rakesh is readmitted after an overdose on the anniversary. He survives. The warning signs were there early, on Tuesday." },
  ],
};

/* ------------------------------------------------------------- Kolkata */
const sen: Campaign = {
  id: "wk-sen",
  tags: tags("Five days on the ward with mania", "bipolar", "Follow a woman through five days of acute mania: safety and dignity on the ward, a missed pregnancy question that matters later, capacity, a family meeting and a team disagreement about medicines."),
  title: "Five days on Ward 2",
  patient: "Payel Sen, 27, school teacher",
  place: "Acute psychiatry ward, medical college hospital, Kolkata",
  blurb: "Admitted on Monday under a supported admission after four nights without sleep, spending her savings and preaching on the Howrah Bridge footpath. By Friday the team must have a plan that keeps her, and her future, safe.",
  note: "Each day starts with the ward papers. What you raise early can change what happens later.",
  start: { risk: 70, trust: 20, insight: 15, family: 45, adherence: 30 },
  chapters: [
    {
      id: "ps1",
      day: "Monday",
      title: "Monday · Admission",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Bed 3, Ms Payel Sen, 27. Supported admission under the Mental Healthcare Act after assessment by a psychiatrist and a second doctor. Mother and husband present.",
          "Not slept. Singing, dancing in the corridor, undressed once in the ward. Calls the nurses 'my angels'. Irritable when stopped.",
          "Past: depressive episode at 22, treated in OPD. No past mania known.",
        ] },
        { kind: "round", from: "Consultant ward round", lines: [
          "Manic episode with grandiose ideas. Psychiatrist to plan medicines after baseline blood tests.",
          "Psychology: mental state, risk and capacity, and a calm care plan with nursing.",
        ] },
      ],
      beats: [
        { text: "Payel spins towards you. 'You are new! Sit, sit. I am going to open a school for ten thousand children. I have already donated my salary.'" },
      ],
      decisions: [
        {
          id: "ps1a",
          kind: "assessment",
          skill: "bipolar:apply",
          prompt: "How do you approach her first?",
          options: [
            o("a", "best", "Keep it short in a quiet corner, one question at a time, and ask about sleep, spending, risky acts and voices.", "Mania worsens with stimulation. A brief, calm assessment gathers what matters and protects her dignity.", { trust: 15, risk: -10 }, ["calmMse"]),
            o("b", "ok", "Take a full history in one long sitting in the busy day room, so nothing is missed today.", "The information is useful, but a long, noisy session overstimulates her.", { trust: 5, risk: 5 }),
            o("c", "poor", "Challenge her plan to open a school for ten thousand children, to test how much insight she has into her illness.", "Arguing with grandiose ideas raises irritability and harms rapport.", { trust: -10, risk: 5 }),
            o("d", "harm", "Joke along with her about the donation in front of the others, to build rapport quickly.", "It exposes her to ridicule she will remember when well.", { trust: -15 }),
          ],
        },
        {
          id: "ps1b",
          kind: "risk",
          skill: "bipolar:apply",
          prompt: "Which risks go into the care plan today?",
          options: [
            o("a", "best", "Sexual vulnerability, exhaustion and dehydration, money and her phone, conflict with others, and absconding.", "Mania brings risks to dignity, money and health as well as safety. Naming them lets nursing protect her.", { risk: -15 }, ["riskPlan"]),
            o("b", "ok", "Absconding and aggression only, as these are the risks the ward watches most closely.", "Real risks, but they miss vulnerability, money and exhaustion.", { risk: -5 }),
            o("c", "poor", "No special risks for now, since she is happy, friendly and keen to talk with everyone.", "Elation hides real risks.", { risk: 10 }),
          ],
        },
      ],
    },
    {
      id: "ps2",
      day: "Tuesday",
      title: "Tuesday · A passing remark",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Slept 3 hours after medication. Ate well. Calmer for an hour after the husband's visit.",
          "Baseline bloods sent yesterday: kidney, liver, thyroid, blood count. Pregnancy test not on the form.",
        ] },
        { kind: "round", from: "Ward round", lines: [
          "Psychiatrist considering a mood stabiliser; valproate is one option being discussed.",
        ] },
      ],
      beats: [
        { text: "During your session Payel laughs. 'My period is late, who cares! Maybe God is sending a baby for my school. I stopped those pills last month, they make me fat.'" },
      ],
      decisions: [
        {
          id: "ps2a",
          kind: "medicines",
          skill: "stabilisers:pharm",
          prompt: "She has stopped her contraceptive pill and her period is late. Valproate is being discussed. What do you do?",
          options: [
            o("a", "best", "Tell the psychiatrist and nurse in charge today that she may be pregnant, before a mood stabiliser is chosen.", "Valproate carries a high risk of birth defects and later learning problems, and is avoided in women who could become pregnant unless nothing else works. A psychologist does not prescribe, but must raise what could change the plan.", { risk: -15, adherence: 5 }, ["raisedPregnancy"]),
            o("b", "ok", "Write it in your session notes clearly, so the team can read it when they next look at her file.", "It is recorded, but notes may not be read before the medicine is started.", { risk: 0 }, ["missedPregnancy"]),
            o("c", "poor", "Treat it as part of her grandiose talk on the ward today, and move on to her mood and sleep.", "Mania does not make a late period untrue. A real medical fact is lost.", { risk: 10 }, ["missedPregnancy"]),
            o("d", "harm", "Tell her that if she is pregnant, that would be a good reason to stop all of her treatment.", "Wrong and dangerous: untreated mania is risky, and decisions belong with the psychiatrist and her.", { risk: 20, adherence: -15 }, ["missedPregnancy"]),
          ],
        },
        {
          id: "ps2b",
          kind: "psychoeducation",
          skill: "bipolar:apply",
          prompt: "She asks why she cannot have her phone. What do you say?",
          options: [
            o("a", "best", "Explain that high mood can lead to messages she may regret, that it is short term, and agree a daily call time.", "Honest, brief reasons with something she can control keep trust.", { trust: 10, insight: 5 }),
            o("b", "ok", "Say it is the ward rule for every patient, and that you cannot make any exception for her.", "True, but it gives her no reason or choice.", { trust: -2 }),
            o("c", "poor", "Give her the phone back to avoid an argument, and ask her to use it only for family calls.", "She has already donated a salary; the risk is real.", { risk: 10 }),
          ],
        },
      ],
    },
    {
      id: "ps3",
      day: "Wednesday",
      title: "Wednesday · Family meeting",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Pregnancy test sent yesterday after psychology raised it: positive, early pregnancy. Psychiatrist has chosen a medicine considered safer in pregnancy and informed obstetrics.", when: { flag: "raisedPregnancy" } },
          { text: "Valproate started yesterday evening as planned.", when: { flag: "missedPregnancy" } },
          "Slept 5 hours. Less singing. Still talks fast.",
        ] },
        { kind: "family", from: "Family meeting notes (you are asked to lead)", lines: [
          "Present: Payel, husband Arnab, mother Mrs Sen, you, the ward sister.",
          "Mother: 'Her father's brother was like this. They kept him at home with a tantrik. We will not do that again.'",
          "Arnab: 'Her in-laws must not know she is admitted. They will say we hid a mad girl.'",
        ] },
      ],
      beats: [
        { text: "Payel talks over everyone, then suddenly cries: 'I have shamed you all.'" },
      ],
      decisions: [
        {
          id: "ps3a",
          kind: "family",
          skill: "bipolar:apply",
          prompt: "How do you run the meeting?",
          options: [
            o("a", "best", "Explain bipolar disorder plainly, respect their wish for privacy, and agree early warning signs and who to call.", "Clear psychoeducation, respect for privacy and a relapse plan build family support.", { family: 20, insight: 10 }, ["relapsePlan"]),
            o("b", "ok", "Let them talk it through, and reassure them that she will be fine once she is back home.", "Warm, but there is no shared understanding or plan.", { family: 8 }),
            o("c", "poor", "Tell Arnab that he must tell her in-laws about the illness today, so nothing is hidden.", "Disclosure is their choice; forcing it breaks trust.", { family: -10 }),
            o("d", "harm", "Discuss her diagnosis with her mother while Payel is asked to wait outside the room.", "Excluding her from her own care is disrespectful and unnecessary.", { trust: -15, family: -5 }),
          ],
        },
        {
          id: "ps3b",
          kind: "assessment",
          skill: "bipolar:apply",
          prompt: "After the meeting she is low and tearful for an hour. What do you check?",
          options: [
            o("a", "best", "Ask directly about suicide, and about mixed feelings of high energy with despair, which carry real risk.", "Mixed states and the crash after mania are high-risk times for suicide.", { risk: -10 }),
            o("b", "ok", "Comfort her, and let her rest in her room for the afternoon without asking more questions.", "Comfort is right, but risk should be asked about.", { trust: 5 }),
            o("c", "poor", "Take the tears as a good sign that the mania is settling, and note it for the round.", "Tears in mania can mean a mixed state, not recovery.", { risk: 10 }),
          ],
        },
      ],
    },
    {
      id: "ps4",
      day: "Thursday",
      title: "Thursday · A disagreement",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Obstetric team reviewed: early pregnancy, no concerns. Payel told; she cried, then said she wants the baby.", when: { flag: "raisedPregnancy" } },
          { text: "Morning: pregnancy test done by obstetrics for nausea: positive, early pregnancy. She has had valproate for two days. Psychiatrist informed; medicine changed; incident report filed; obstetrics to counsel her.", when: { flag: "missedPregnancy" } },
        ] },
        { kind: "team", from: "Team note", lines: [
          "Senior resident: 'She is calmer. Let us move her to the open ward and allow her phone back.'",
          "Ward sister: 'She sent forty messages to colleagues from the visitor's phone last night.'",
        ] },
      ],
      beats: [
        { text: "Payel is quieter but still awake at 2 am. She asks you, 'Will my baby be all right?'", when: { flag: "raisedPregnancy" } },
        { text: "Payel is furious and frightened: 'Nobody asked me. What have you given my baby?'", when: { flag: "missedPregnancy" } },
      ],
      decisions: [
        {
          id: "ps4a",
          kind: "risk",
          skill: "bipolar:apply",
          prompt: "What do you say in the team discussion?",
          options: [
            o("a", "best", "Share the evidence both ways and suggest a step: open ward by day, set phone time, and review in two days.", "A graded step, based on observed behaviour, balances recovery and dignity with risk.", { risk: -10, trust: 10 }),
            o("b", "ok", "Agree with the sister in charge and keep everything as it is until the next ward round.", "Safe, but it does not recognise her real progress.", { trust: -3 }),
            o("c", "poor", "Back the move to the open ward and full use of her phone from today, as she asks.", "Too much, too soon, given last night's messaging.", { risk: 10 }),
          ],
        },
        {
          id: "ps4b",
          kind: "psychoeducation",
          skill: "stabilisers:pharm",
          prompt: "She asks about her baby and her medicines. What is your part?",
          options: [
            o("a", "best", "Listen to her fears, be honest about what you know, and arrange a joint meeting with the psychiatrist and obstetrician.", "Honesty and getting the right experts is the psychologist's role. Open disclosure keeps trust when something has gone wrong.", { trust: 15, adherence: 10 }),
            o("b", "ok", "Tell her the doctors will explain everything to her at the next ward round, in a few days.", "True, but she is left alone with her fear.", { trust: 2 }),
            o("c", "harm", "Tell her not to worry, because nothing she has taken could have harmed the baby.", "False reassurance about something you cannot know breaks trust later.", { trust: -20 }),
          ],
        },
      ],
    },
    {
      id: "ps5",
      day: "Friday",
      title: "Friday · The plan",
      papers: [
        { kind: "handover", from: "Day nurse", lines: [
          "Slept 6 hours. Talking at a normal pace for most of the morning. Asked for her lesson plans.",
          "Discharge being planned for the coming days if she keeps improving.",
        ] },
      ],
      beats: [
        { text: "Payel, calmer: 'I am scared it will come back after the baby.'" },
      ],
      decisions: [
        {
          id: "ps5a",
          kind: "referral",
          skill: "bipolar:apply",
          prompt: "She is right to worry. What do you plan?",
          options: [
            o("a", "best", "Link her to perinatal follow up with obstetrics, plan sleep after delivery with her family, and write down warning signs.", "The months after childbirth carry a high relapse risk in bipolar disorder. Planning ahead saves lives.", { risk: -15, adherence: 15, family: 5 }),
            o("b", "ok", "Book a general psychiatry follow up at the OPD, the same as for any discharge from the ward.", "Follow up is needed, but the perinatal risk needs a specific plan.", { adherence: 5 }),
            o("c", "poor", "Tell her not to worry about relapse until the baby is born, and plan it nearer the time.", "Leaving the plan to later misses the chance to prevent a relapse.", { risk: 10 }),
          ],
        },
        {
          id: "ps5b",
          kind: "psychoeducation",
          skill: "bipolar:apply",
          prompt: "What do you start in your sessions with her before discharge?",
          options: [
            o("a", "best", "A mood and sleep diary, her own relapse signs, a plan for stress at school, and family help.", "Psychoeducation and relapse prevention work alongside medicines to reduce future episodes.", { insight: 15, adherence: 5 }),
            o("b", "ok", "A general stress management leaflet, with breathing exercises she can practise at home.", "Helpful but not specific to bipolar disorder.", { insight: 3 }),
            o("c", "poor", "Nothing for now, since this work is best started once she is fully well and at home.", "Insight is growing now; this is the time to start.", { insight: -5 }),
          ],
        },
      ],
    },
  ],
  review: [
    { when: { flag: "calmMse" }, good: true, text: "Monday: a short, calm assessment protected her dignity and got the facts." },
    { when: { flag: "riskPlan" }, good: true, text: "Monday: you named vulnerability, money and exhaustion as risks, so nursing could protect her." },
    { when: { flag: "raisedPregnancy" }, good: true, text: "Tuesday: you passed on a remark about a late period the same day. The pregnancy test was done before a mood stabiliser was chosen." },
    { when: { flag: "missedPregnancy" }, good: false, text: "Tuesday: the late period was heard but not raised in time. On Thursday a positive test came after two days of valproate. A psychologist does not prescribe, but must pass on what could change the prescription, the same day." },
    { when: { flag: "relapsePlan" }, good: true, text: "Wednesday: the family left with a relapse plan that respected their privacy." },
  ],
  endings: [
    { min: 72, title: "Lesson plans", text: "Payel goes home steady, with a perinatal plan and a family who know her early signs. Months later she brings her daughter to the clinic, and her lesson plans." },
    { min: 50, title: "Home, carefully", text: "Payel is discharged with follow up, but the plan for after the birth is thin and the family are anxious." },
    { min: 0, title: "A hard return", text: "Payel stops treatment and relapses soon after the birth. She is readmitted, and her trust in the team is low." },
  ],
};

export const CAMPAIGNS_G: Campaign[] = [parmar, sen];
