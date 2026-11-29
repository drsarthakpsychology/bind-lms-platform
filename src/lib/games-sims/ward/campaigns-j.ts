/**
 * Ward Week campaigns, set J: five days with the psychiatry liaison team on
 * a medicine ward, Monday to Friday, with ward papers that change with
 * earlier choices. A young woman after a paracetamol overdose says on
 * Tuesday that she took the tablets over the whole day; passed on to the
 * medicine doctor at once it changes her treatment, left in a note it
 * shows up as liver trouble. Original teaching story; the player is a
 * trainee psychologist, so medicine questions go to the doctors.
 */
import type { Campaign } from "./engine";
import { o, tags } from "./kit";

/* ------------------------------------------------------- Visakhapatnam */
const sravani: Campaign = {
  id: "wk-sravani",
  tags: tags("Five days with the liaison team after an overdose", "suicide", "Follow a young woman through five days on a medicine ward after a paracetamol overdose: ease her fear of the law, pass on a tablet timeline that changes her treatment, act on loan app harassment, work with her family and plan a safe discharge."),
  title: "Five days on the medicine ward",
  patient: "Sravani Reddy, 23, call centre worker",
  place: "Medicine ward with the psychiatry liaison team, government general hospital, Visakhapatnam",
  blurb: "Her roommate brought her in on Sunday night after she swallowed paracetamol. She keeps her phone face down and jumps every time it buzzes.",
  note: "Each day starts with the ward papers. What you pass on early can change what happens later.",
  start: { risk: 75, trust: 20, insight: 25, family: 30, adherence: 30 },
  chapters: [
    {
      id: "ks1",
      day: "Monday",
      title: "Monday · On the medicine ward",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Bed 21, Ms Sravani Reddy, 23. Brought by her roommate at 11 pm on Sunday. Told casualty she took 10 tablets of paracetamol 500 mg at 9 pm.",
          "Blood level at 4 hours was below the treatment line on the chart, so no antidote drip was started. Liver tests due this morning.",
          "Medico-legal case registered in casualty, as for every overdose. Cries when the phone rings.",
        ] },
        { kind: "round", from: "Medicine unit round", lines: [
          "Medically stable. Nurse to keep her in sight. Psychiatry liaison asked to see her today.",
          "Psychology: risk assessment, what led to the overdose, and who supports her.",
        ] },
      ],
      beats: [
        { text: "Sravani grips the sheet. 'Madam, will the police take me? The casualty sir wrote something about police.'" },
      ],
      decisions: [
        {
          id: "ks1a",
          kind: "psychoeducation",
          skill: "ethics-law:apply",
          prompt: "She is afraid she will be jailed for trying to die. What do you tell her?",
          options: [
            o("a", "best", "Say the law presumes great stress behind a suicide attempt and does not punish it.", "Under the Mental Healthcare Act a person who attempts suicide is presumed to be under severe stress and is not punished, and the state must give care. The medico-legal record is routine.", { trust: 15, risk: -5 }, ["lawEased"]),
            o("b", "ok", "Say the police note is only paperwork done in casualty, and that the doctors will explain it to her.", "Reassuring and roughly right, but she is left without the protection the law gives her.", { trust: 5 }),
            o("c", "poor", "Say the legal side is not your area and that she should ask the medicine team about the police.", "Her fear blocks honest talk about risk; a clear answer is part of your work.", { trust: -5 }),
            o("d", "harm", "Say it may count as a crime and she must promise never to try again, to keep out of trouble.", "This is false and turns care into a threat, which makes her less likely to tell you the truth.", { trust: -20, risk: 10 }),
          ],
        },
        {
          id: "ks1b",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "How do you assess her risk today?",
          options: [
            o("a", "best", "Ask her intent, what she thought the tablets would do, what led up to it, and how she feels now.", "Intent, expected lethality, the story before it and her feelings now are the core of a risk assessment after self-harm.", { risk: -10, insight: 10 }, ["fullStory"]),
            o("b", "ok", "Use a suicide risk scale with her, go through her answers together, and see her again tomorrow.", "A scale can help, but it does not replace hearing her story; scores alone predict poorly.", { risk: -5 }),
            o("c", "poor", "Wait until the medicine team says she is fit before you assess her at all, so you do not tire her.", "Risk does not wait for medical clearance; she is on an open ward with her phone ringing.", { risk: 10 }),
            o("d", "harm", "Tell her paracetamol rarely kills, so she need not worry about what she did on Sunday night.", "False and minimising: paracetamol can cause fatal liver failure days later.", { trust: -10, risk: 15 }),
          ],
        },
      ],
    },
    {
      id: "ks2",
      day: "Tuesday",
      title: "Tuesday · A longer day",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          "Slept little. Phone rang through the night; she did not answer. Mild nausea.",
          "Liver tests yesterday: normal. Medicine plan: home tomorrow if the psychiatry team agrees.",
        ] },
      ],
      beats: [
        { text: "She shows you her phone: an instant loan app she borrowed 8,000 rupees from has sent her contacts edited photos of her face and calls her a thief." },
        { text: "Then, quietly: 'Sunday was so long. Every time they called I took two or three tablets, from the morning. At night I finished the strip.'" },
      ],
      decisions: [
        {
          id: "ks2a",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "She took tablets on and off all Sunday, not all at 9 pm as the chart says. What do you do?",
          options: [
            o("a", "best", "Tell the medicine doctor now that the tablets were spread over the day, so the chart may not hold.", "When tablets are taken over hours, a single blood level cannot rule out danger, and the dose may be larger. The doctor must know now.", { risk: -20 }, ["caughtStagger"]),
            o("b", "poor", "Write the new timeline clearly in your liaison note, which the medicine team will read on their round.", "Her treatment rested on the wrong timeline. Waiting for a round can cost the liver hours.", { risk: 10 }, ["missedStagger"]),
            o("c", "poor", "Leave it, since her blood level was below the line and the medicine team has already made its plan.", "That level assumed one dose at 9 pm. A new timeline is exactly what the doctors need.", { risk: 15 }, ["missedStagger"]),
            o("d", "harm", "Ask her to keep the timeline to herself so that the doctors do not have to start everything again.", "Hiding a fact that changes treatment puts her life at risk.", { risk: 20, trust: -5 }, ["missedStagger"]),
          ],
        },
        {
          id: "ks2b",
          kind: "referral",
          skill: "suicide:apply",
          prompt: "The loan app is sending her contacts edited photos and calling her a thief. What do you do?",
          options: [
            o("a", "best", "With the social worker, help her report it on the cyber crime line 1930 and save the messages.", "Loan app harassment is a crime. Reporting it and keeping the proof gives her back some control over the trigger.", { risk: -10, trust: 10 }, ["reported"]),
            o("b", "ok", "Suggest she blocks the numbers and keeps her phone off for now, and talk it over again tomorrow.", "Gives short relief, but the harassment goes on and the proof may be lost.", { risk: -3 }),
            o("c", "poor", "Advise her to pay whatever they ask so the calls stop, even if she must borrow from a friend.", "Paying often leads to more demands and new debt.", { risk: 5 }),
            o("d", "harm", "Tell her it was her own fault for borrowing from an app and she must now face the shame.", "Blame adds to the shame that drove the overdose.", { trust: -20, risk: 15 }),
          ],
        },
      ],
    },
    {
      id: "ks3",
      day: "Wednesday",
      title: "Wednesday · Family meeting",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Medicine doctor saw her at 1 pm on Tuesday after psychology passed on the new timeline. Antidote drip started at once; liver tests repeated. Discharge put off.", when: { flag: "caughtStagger" } },
          { text: "Plan unchanged. Vomited twice overnight. Says there is pain under her right ribs. Given an anti-sickness injection.", when: { flag: "missedStagger" } },
          "Mother and elder brother arrived from Srikakulam this morning.",
        ] },
        { kind: "family", from: "Family meeting notes (you are asked to lead)", lines: [
          "Present: Sravani, mother Padma, brother Kiran, ward nurse, you.",
          "Kiran: 'People in the village are asking. She should come home and get married.'",
          "Padma: 'Why did she not tell us about the money?'",
        ] },
      ],
      beats: [
        { text: "Sravani pulls the sheet up to her chin." },
        { text: "Before the meeting starts she is sick again and holds her right side.", when: { flag: "missedStagger" } },
      ],
      decisions: [
        {
          id: "ks3x",
          kind: "risk",
          when: { flag: "missedStagger" },
          skill: "suicide:risk",
          prompt: "She is vomiting and has pain under her right ribs. What do you do?",
          options: [
            o("a", "best", "Ask the medicine doctor to see her now, and say the tablets were spread over Sunday.", "Vomiting and pain under the right ribs after paracetamol can mean liver injury. A doctor now, with the true timeline.", { risk: -10 }, ["lateCatch"]),
            o("b", "harm", "Ask the nurse for another anti-sickness injection and see how she is by the evening.", "Psychologists do not ask for medicines, and treating the sickness alone hides a sign of liver damage.", { risk: 10 }, ["icu"]),
            o("c", "poor", "Carry on with the family meeting, since sickness after an overdose is common and settles.", "These are signs the liver may be failing; the meeting can wait.", { risk: 15 }, ["icu"]),
            o("d", "harm", "Tell her the pain is from stress and ask her to breathe slowly with you for a while.", "Calling a medical sign stress delays treatment that may save her liver.", { risk: 20 }, ["icu"]),
          ],
        },
        {
          id: "ks3a",
          kind: "family",
          skill: "suicide:apply",
          prompt: "How do you lead the meeting?",
          options: [
            o("a", "best", "With her consent, explain how the loan pressure grew, and ask what help each can give.", "She chooses what is shared. Understanding the trigger turns blame into practical help.", { family: 20, trust: 10 }, ["familyOn"]),
            o("b", "ok", "Let the family speak freely, then ask them to come back tomorrow when tempers have cooled.", "Venting has a place, but they leave with no plan and the same blame.", { family: 5 }),
            o("c", "poor", "Agree with Kiran that some time in the village would take her well away from the stress.", "A plan made over her head, with marriage pressure, can add to her distress.", { family: 5, trust: -10 }),
            o("d", "harm", "Show the family the edited photos so that they understand how serious the harassment is.", "It breaks her confidence and adds to her shame in front of her family.", { trust: -20, family: -5, risk: 10 }),
          ],
        },
      ],
    },
    {
      id: "ks4",
      day: "Thursday",
      title: "Thursday · Fit to go?",
      papers: [
        { kind: "handover", from: "Night nurse to day team", lines: [
          { text: "Antidote course finished. Liver tests settling. Physician: medically fit from Friday.", when: { flag: "caughtStagger" } },
          { text: "Antidote drip started late on Wednesday after a second review. Liver tests worse before they improve. Physician: not fit before Saturday.", when: { flag: "lateCatch" } },
          { text: "4 am: drowsy, eyes yellow. Moved to the medical ICU; antidote started; liver unit informed.", when: { flag: "icu" } },
        ] },
        { kind: "team", from: "Team note", lines: [
          "Medicine registrar: 'Once the liver is fine she can go.'",
          { text: "Medicine registrar adds: 'She says she is fine now.'", when: { notFlag: "icu" } },
          "Ward nurse: 'The loan calls still come. Her roommate says she can stay with her.'",
          "Roommate: 'We keep a full box of paracetamol and cold tablets in our room.'",
        ] },
      ],
      beats: [
        { text: "Sravani: 'I am okay now, madam. I just want to go back to work.'", when: { notFlag: "icu" } },
        { text: "In the ICU she is drowsy and yellow. Her roommate waits outside, holding a phone that still buzzes.", when: { flag: "icu" } },
      ],
      decisions: [
        {
          id: "ks4a",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "The team asks whether she is safe to go once the liver allows. What do you say?",
          options: [
            o("a", "best", "Say her risk is lower, but the loan calls go on, so she needs a safety plan first.", "Risk is judged on what has changed and what has not. The trigger is still live, so a plan comes first.", { risk: -10, adherence: 10 }, ["planned"]),
            o("b", "ok", "Say you are still worried, and ask the psychiatrist to see her once more before discharge.", "Fair, but your own assessment and plan are what the team needs.", { risk: -3 }),
            o("c", "poor", "Say she is safe now, as she says she is fine and wants to go back to her job.", "Wanting to leave is not the same as lower risk, with the trigger still going on.", { risk: 10 }, ["rushed"]),
            o("d", "harm", "Suggest she is kept on the ward against her will until the loan calls have fully stopped.", "Holding her needs grounds the law sets out; loan calls are not one of them.", { trust: -20, risk: 5 }),
          ],
        },
        {
          id: "ks4b",
          kind: "risk",
          skill: "suicide:risk",
          prompt: "Her roommate keeps a full box of paracetamol and cold tablets in their room. What do you plan?",
          options: [
            o("a", "best", "Agree with both that the roommate keeps a small supply locked away and clears the rest.", "Limiting the tablets at hand is one of the best proven ways to prevent a repeat overdose.", { risk: -15 }, ["meansOff"]),
            o("b", "poor", "Ask the psychiatrist to prescribe only small supplies, and let the roommate know about it.", "Small supplies help later, but the full box already in the room stays within reach of her now.", { risk: 5 }),
            o("c", "poor", "Leave it, since tablets are sold in every shop and taking them out of the room changes nothing.", "Means restriction works: fewer tablets at hand and a delay save lives.", { risk: 10 }),
          ],
        },
      ],
    },
    {
      id: "ks5",
      day: "Friday",
      title: "Friday · Going home",
      papers: [
        { kind: "handover", from: "Day nurse", lines: [
          { text: "Medicine team: fit for discharge on Saturday.", when: { notFlag: "icu" } },
          { text: "Still in the medical ICU. Discharge will be planned when the liver team allows.", when: { flag: "icu" } },
          { text: "Discharge planned to her roommate's flat. Safety plan signed.", when: { flag: "planned", notFlag: "icu" } },
          { text: "Roommate has cleared the tablet box and keeps a small supply locked away.", when: { flag: "meansOff" } },
          { text: "Cyber crime complaint number noted in the file.", when: { flag: "reported" } },
          { text: "Discharge planned. No follow up date written. Loan app still calling.", when: { flag: "rushed", notFlag: "icu" } },
        ] },
      ],
      beats: [
        { text: "It is your last day with Sravani." },
      ],
      decisions: [
        {
          id: "ks5a",
          kind: "referral",
          skill: "suicide:apply",
          prompt: "What follow up do you arrange for when she leaves hospital?",
          options: [
            o("a", "best", "A call tomorrow, an early liaison clinic visit, and the social worker for the loan.", "The days after discharge carry the highest risk of a repeat; early contact covers them.", { risk: -10, adherence: 15 }),
            o("b", "poor", "A psychiatry clinic visit in about a month, and a helpline number in case she needs it.", "Something, but it leaves the riskiest days uncovered.", { adherence: 5, risk: 5 }),
            o("c", "poor", "Ask her to come back to the clinic on her own if she ever feels as low as this again.", "People rarely come back on their own at their lowest.", { adherence: -10, risk: 5 }),
          ],
        },
        {
          id: "ks5b",
          kind: "psychoeducation",
          skill: "suicide:apply",
          prompt: "What goes in the safety plan you write with her?",
          options: [
            o("a", "best", "Her warning signs, like a run of loan calls, what she will do then, and two people to call.", "A plan in her own words, with named people, is the one she will use on a bad night.", { insight: 15, adherence: 5 }),
            o("b", "ok", "The Tele-MANAS number 14416 and the clinic number, written on a card to keep in her purse.", "Good to have, but numbers alone are not a plan for the moment it gets hard.", { insight: 3 }),
            o("c", "poor", "A promise to her mother, made in front of you, that she will never try anything like this again.", "A promise under pressure is not a plan.", { trust: -5 }),
          ],
        },
      ],
    },
  ],
  review: [
    { when: { flag: "lawEased" }, good: true, text: "Monday: you told her the law does not punish a suicide attempt. After that she spoke freely." },
    { when: { flag: "fullStory" }, good: true, text: "Monday: you asked about her intent and what led up to the overdose, not only a score." },
    { when: { flag: "caughtStagger" }, good: true, text: "Tuesday: you told the medicine doctor at once that the tablets were spread over Sunday. The drip started that afternoon and her liver recovered." },
    { when: { flag: "missedStagger" }, good: false, text: "Tuesday: the new timeline waited. By Wednesday morning she was vomiting with pain under her right ribs. A fact that changes treatment goes to the doctor the same hour." },
    { when: { flag: "lateCatch" }, good: true, text: "Wednesday: you called the doctor for her vomiting and pain and gave the true timeline. The drip started late, but it started." },
    { when: { flag: "icu" }, good: false, text: "Wednesday: vomiting and pain under her right ribs did not reach a doctor. By Thursday she was in the ICU with yellow eyes. Signs of liver injury after paracetamol need a doctor now." },
    { when: { flag: "reported" }, good: true, text: "Tuesday: you helped her report the loan app on 1930 and keep the proof." },
    { when: { flag: "familyOn" }, good: true, text: "Wednesday: with her agreement, the family heard the story behind the overdose and offered help, not blame." },
    { when: { flag: "meansOff" }, good: true, text: "Thursday: the tablet box in her room was cleared before she went home." },
    { when: { flag: "rushed", notFlag: "icu" }, good: false, text: "Thursday: discharge on her word, with the loan calls still coming." },
  ],
  endings: [
    { min: 72, title: "Back on her shift", text: "Sravani returns to work. The cyber crime cell shuts down the app's numbers, and the social worker helps her deal with the loan. She calls her roommate, not the strip, on the bad night that comes." },
    { min: 50, title: "Holding on", text: "Sravani is home and safer, but the calls still unsettle her and she misses some clinic visits." },
    { min: 0, title: "Back in casualty", text: "Sravani is brought back after another overdose. She no longer trusts the people who could have helped." },
  ],
};

export const CAMPAIGNS_J: Campaign[] = [sravani];
