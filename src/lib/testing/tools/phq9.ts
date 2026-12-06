import type { ToolDef } from "../types";

/**
 * PHQ-9. REAL: the nine items, the response options and points, the
 * not-scored difficulty question, and the severity bands (0 to 4, 5 to 9,
 * 10 to 14, 15 to 19, 20 to 27) are the published instrument, which its
 * copyright holder states may be reproduced and used without permission.
 * Items 6 and 8 are printed with a comma in place of the original dash
 * (house text rule). SELF-WRITTEN: the clients, the filled forms, the administration
 * checks, the interpretations and the model paragraphs. The same-day risk
 * step for any positive item 9 is this school's practice rule.
 */

const OPTIONS = [
  { label: "Not at all", points: 0 },
  { label: "Several days", points: 1 },
  { label: "More than half the days", points: 2 },
  { label: "Nearly every day", points: 3 },
];

export const PHQ9: ToolDef = {
  id: "phq9",
  name: "PHQ-9",
  short: "Questions on low mood over the last two weeks.",
  source: "Real items and real cut-offs. Free to use. The clients are made up.",
  kind: "rating",
  stem: "Over the last 2 weeks, how often have you been bothered by any of the following problems?",
  items: [
    { id: "1", text: "Little interest or pleasure in doing things", options: OPTIONS },
    { id: "2", text: "Feeling down, depressed, or hopeless", options: OPTIONS },
    { id: "3", text: "Trouble falling or staying asleep, or sleeping too much", options: OPTIONS },
    { id: "4", text: "Feeling tired or having little energy", options: OPTIONS },
    { id: "5", text: "Poor appetite or overeating", options: OPTIONS },
    { id: "6", text: "Feeling bad about yourself, or that you are a failure or have let yourself or your family down", options: OPTIONS },
    { id: "7", text: "Trouble concentrating on things, such as reading the newspaper or watching television", options: OPTIONS },
    { id: "8", text: "Moving or speaking so slowly that other people could have noticed? Or the opposite, being so fidgety or restless that you have been moving around a lot more than usual", options: OPTIONS },
    { id: "9", text: "Thoughts that you would be better off dead or of hurting yourself in some way", options: OPTIONS },
  ],
  bands: [
    { min: 0, max: 4, label: "Minimal", meaning: "Few symptoms. Watch, no action from the score alone." },
    { min: 5, max: 9, label: "Mild", meaning: "Some symptoms. Watch and repeat the check at follow up." },
    { min: 10, max: 14, label: "Moderate", meaning: "Clear symptoms. A full clinical assessment is needed." },
    { min: 15, max: 19, label: "Moderately severe", meaning: "Many symptoms. A full assessment and a treatment plan are needed soon." },
    { min: 20, max: 27, label: "Severe", meaning: "Many symptoms on more than half the days. Prompt full assessment and treatment plan." },
  ],
  extras: ["safety"],
  script: [
    {
      title: "Before you start",
      lines: [
        "Hand the form over or read it aloud in the language the client knows best. Use a translation your team has checked, not one made up on the spot.",
        "Say the time frame clearly: the last two weeks, not today and not the whole year.",
        "Read the stem and the four answers once. Let the client choose. Do not suggest an answer.",
      ],
    },
    {
      title: "While they answer",
      lines: [
        "No time limit. Most people finish in two to five minutes.",
        "If they ask what an item means, read it again slowly. You may give a plain word for a hard one, but do not add examples that push an answer.",
        "If an item is blank or two boxes are ticked, ask the client before they leave and note what they said. Change the form only with them, and initial the change.",
      ],
    },
    {
      title: "Item 9 and safety",
      lines: [
        "Look at item 9 before the client leaves the room, every time.",
        "Any answer other than Not at all, or any written note about death or self harm anywhere on the form, means a risk assessment the same day and telling your supervisor the same day.",
        "Do not wait for the total. A low total with a positive item 9 still needs the risk step.",
      ],
    },
    {
      title: "Scoring",
      lines: [
        "Not at all is 0, Several days is 1, More than half the days is 2, Nearly every day is 3.",
        "Add items 1 to 9. The total runs from 0 to 27.",
        "The last question, on how difficult life has been, is not added to the total. Report it in words.",
      ],
    },
    {
      title: "Common errors",
      lines: [
        "Adding the difficulty question into the total.",
        "Reading the score as a diagnosis. The PHQ-9 screens; a clinical interview decides.",
        "Scoring the crossed out answer instead of the final, initialled one.",
        "Missing a margin note because item 9 says Not at all.",
      ],
    },
  ],
  checks: [
    {
      id: "phq9-a1",
      prompt: "The client asks, \"Should I answer for how I feel today?\" What do you say?",
      options: [
        { id: "a", text: "\"Yes, today is what matters.\"" },
        { id: "b", text: "\"Think about the last two weeks, and how often each one bothered you.\"" },
        { id: "c", text: "\"Think about the last month.\"" },
      ],
      answer: "b",
      why: "The PHQ-9 asks about the last two weeks. A different time frame changes what the score means.",
    },
    {
      id: "phq9-a2",
      prompt: "The total is 6, but item 9 is ticked Several days. What now?",
      options: [
        { id: "a", text: "Mild band, so book a routine follow up." },
        { id: "b", text: "Ask about it gently, do a risk assessment the same day and tell your supervisor the same day." },
        { id: "c", text: "Mention it in the report next week." },
      ],
      answer: "b",
      why: "Any positive answer on item 9 needs a same-day risk assessment and a same-day word with your supervisor, whatever the total.",
    },
    {
      id: "phq9-a3",
      prompt: "The client cannot read the form well. What do you do?",
      options: [
        { id: "a", text: "Read each item aloud in their language, read the four answers, and let them choose." },
        { id: "b", text: "Guess the answers from the interview." },
        { id: "c", text: "Ask a relative in the waiting room to answer for them." },
      ],
      answer: "a",
      why: "Reading it aloud keeps it the client's own answer. A guess or a relative's answer is a different measure.",
    },
    {
      id: "phq9-a4",
      prompt: "Two boxes are ticked on item 5. The client is still in the room.",
      options: [
        { id: "a", text: "Score the higher box." },
        { id: "b", text: "Ask which fits best, mark the answer with them and initial it." },
        { id: "c", text: "Leave item 5 out of the total." },
      ],
      answer: "b",
      why: "Ask the client while you can. Then the score is their answer, not your guess.",
    },
  ],
  protocols: [
    {
      id: "phq9-neha",
      title: "Neha, tired all the time",
      level: 1,
      client: {
        name: "Neha Sharma",
        age: "27, woman",
        setting: "Urban primary health centre, Ahmedabad",
        referral: "Dr Desai asks: \"Tired and sleeping badly for a month, blood tests normal. Is this depression?\"",
        observations: "Neha came alone and on time. She spoke softly, smiled a little when talking about her niece, and became tearful when asked about work. She filled the form herself in about three minutes.",
      },
      answers: [2, 2, 3, 2, 1, 2, 1, 0, 0],
      difficulty: "Somewhat difficult",
      expect: { total: 13, band: "Moderate", safety: false },
      interpret: {
        prompt: "Which reading of Neha's PHQ-9 can you defend?",
        options: [
          { id: "a", text: "Neha has major depressive disorder of moderate severity.", ok: false, why: "A screening score cannot make a diagnosis. The interview has to show the criteria, their duration and what else could explain them." },
          { id: "b", text: "Neha reports depressive symptoms in the moderate range over the last two weeks; a full clinical assessment is needed to see whether they meet criteria for a depressive disorder.", ok: true, why: "It states the score's band and time frame and names the next step without over-reading." },
          { id: "c", text: "Her blood tests are normal, so the tiredness must be psychological.", ok: false, why: "Normal tests do not prove a cause. The score describes symptoms, not where they come from." },
          { id: "d", text: "A score of 13 is below 15, so there is nothing to act on.", ok: false, why: "10 to 14 is the moderate band. That is enough to need a full assessment." },
        ],
      },
      report: {
        referral: ["depress", "dr desai", "referral", "tired"],
        observed: ["tearful", "softly", "alone", "smiled", "came"],
        model:
          "Neha completed the PHQ-9 on her own. Her total of 13 falls in the moderate range and shows low mood, loss of interest, poor sleep, tiredness and feeling bad about herself on more than half the days over the last two weeks. She said these problems made life somewhat difficult. She was tearful when talking about work but smiled when speaking of her niece. Item 9 was answered Not at all. The PHQ-9 is a self-report screen and does not make a diagnosis on its own. To answer Dr Desai's question, I recommend a full clinical interview for a depressive disorder, with a repeat PHQ-9 at follow up to track change.",
      },
    },
    {
      id: "phq9-ramesh",
      title: "Ramesh, at the diabetes clinic",
      level: 2,
      client: {
        name: "Ramesh Kumar",
        age: "46, man",
        setting: "Diabetes clinic, district hospital, Lucknow",
        referral: "The diabetologist asks: \"Sugars out of control, missing insulin doses. Is low mood part of this?\"",
        observations: "Ramesh sat slumped, answered in short sentences and took long pauses before answering. His wife waited outside. He changed one answer after thinking it over.",
      },
      intro: "Self-report form. Look for marks next to the ticks.",
      answers: [3, 3, 2, 3, 2, 2, 2, 1, 1],
      marks: { 3: "Several days crossed out. Nearly every day ticked and initialled by the client." },
      difficulty: "Very difficult",
      expect: { total: 19, band: "Moderately severe", safety: true },
      interpret: {
        prompt: "What is the defensible reading, and what must happen first?",
        options: [
          { id: "a", text: "Moderately severe depressive symptoms; item 9 is positive, so a same-day risk assessment and telling the supervisor come before anything else, then a full assessment.", ok: true, why: "It puts safety first and keeps the score as a description of symptoms." },
          { id: "b", text: "His low mood is caused by his diabetes.", ok: false, why: "The score cannot tell you the cause. Diabetes, life events and depression can all feed each other." },
          { id: "c", text: "Ask the doctor to start an antidepressant.", ok: false, why: "Medicine decisions belong to the doctor after their own assessment. A psychologist reports findings and recommends a medical review if needed." },
          { id: "d", text: "Item 9 was only Several days, so it can wait for the next visit.", ok: false, why: "Any positive answer on item 9 needs a same-day risk assessment." },
        ],
      },
      report: {
        referral: ["insulin", "diabet", "sugar", "low mood", "depress"],
        observed: ["slumped", "pause", "short", "changed"],
        safety: true,
        model:
          "Ramesh scored 19 on the PHQ-9, in the moderately severe range, after changing item 4 to Nearly every day himself. He reported loss of interest, low mood and tiredness nearly every day over the last two weeks, and said these made life very difficult. He sat slumped and paused for a long time before answering. He answered item 9 as Several days, so I completed a risk assessment the same day and informed my supervisor. The PHQ-9 screens for symptoms; it does not diagnose and cannot say whether his diabetes and his mood are linked. In answer to the diabetologist, low mood may be part of the missed doses. I recommend a full clinical assessment, a review by the psychiatrist if the team agrees, and a repeat PHQ-9 in two to four weeks.",
      },
    },
    {
      id: "phq9-fatima",
      title: "Fatima, a note in the margin",
      level: 3,
      client: {
        name: "Fatima Shaikh",
        age: "19, woman",
        setting: "College counselling centre, Mumbai",
        referral: "Her class teacher writes: \"Marks have dropped this term and she has stopped coming to practicals. Please see her.\"",
        observations: "Fatima kept her bag on her lap and looked at the floor for most of the session. She said she was \"fine, just busy\". She finished the form quickly and handed it back face down.",
      },
      intro: "Self-report form. Read every mark on the page.",
      answers: [1, 1, 0, 1, 1, 1, 2, 0, 0],
      marks: {
        6: "Two boxes ticked at first. Counsellor's note: asked her, she said More than half the days. Initialled by both.",
        8: "Written in the margin beside item 9: \"sometimes I think everyone would manage better without me\".",
      },
      difficulty: "Somewhat difficult",
      riskNote: true,
      expect: { total: 7, band: "Mild", safety: true },
      interpret: {
        prompt: "Fatima's total is low. What is the defensible reading?",
        options: [
          { id: "a", text: "Mild band and item 9 is Not at all, so there is no risk.", ok: false, why: "The margin note is a statement about her death being better for others. It needs the same-day risk step whatever the boxes say." },
          { id: "b", text: "Mild depressive symptoms on the form, but the margin note needs a same-day risk assessment and telling the supervisor; she may also be under-reporting.", ok: true, why: "It reads the whole form, not just the boxes, and notes that a quick, face-down form may hide more." },
          { id: "c", text: "She is hiding a severe depression.", ok: false, why: "You may suspect under-reporting, but you cannot say it is severe without evidence from the interview." },
          { id: "d", text: "Her marks dropped because of depression.", ok: false, why: "The screen cannot show the cause of the drop in marks." },
        ],
      },
      report: {
        referral: ["marks", "practical", "teacher", "college"],
        observed: ["floor", "bag", "face down", "fine", "quickly"],
        safety: true,
        model:
          "Fatima scored 7 on the PHQ-9, in the mild range, with trouble concentrating on more than half the days after she clarified item 7 with me. She answered item 9 as Not at all, but wrote in the margin that everyone would manage better without her, so I completed a risk assessment the same day and informed my supervisor. She looked at the floor, said she was fine and returned the form face down, so her answers may understate how she feels. The PHQ-9 is a self-report screen and does not diagnose. About the teacher's concern over her marks and missed practicals, low mood may play a part, but this needs a full interview. I recommend follow up within a week and a repeat PHQ-9.",
      },
    },
  ],
};
