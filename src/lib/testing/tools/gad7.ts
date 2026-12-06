import type { ToolDef } from "../types";

/**
 * GAD-7. REAL: the seven items, the response options and points, and the
 * bands (0 to 4 minimal, 5 to 9 mild, 10 to 14 moderate, 15 to 21 severe)
 * with 10 as the usual point for further assessment. The copyright holder
 * states it may be reproduced and used without permission. SELF-WRITTEN:
 * the clients, the forms, the checks, the interpretations and the model
 * paragraphs.
 */

const OPTIONS = [
  { label: "Not at all", points: 0 },
  { label: "Several days", points: 1 },
  { label: "More than half the days", points: 2 },
  { label: "Nearly every day", points: 3 },
];

export const GAD7: ToolDef = {
  id: "gad7",
  name: "GAD-7",
  short: "Seven questions on worry and tension over the last two weeks.",
  source: "Real items and real cut-offs. Free to use. The clients are made up.",
  kind: "rating",
  stem: "Over the last 2 weeks, how often have you been bothered by the following problems?",
  items: [
    { id: "1", text: "Feeling nervous, anxious, or on edge", options: OPTIONS },
    { id: "2", text: "Not being able to stop or control worrying", options: OPTIONS },
    { id: "3", text: "Worrying too much about different things", options: OPTIONS },
    { id: "4", text: "Trouble relaxing", options: OPTIONS },
    { id: "5", text: "Being so restless that it is hard to sit still", options: OPTIONS },
    { id: "6", text: "Becoming easily annoyed or irritable", options: OPTIONS },
    { id: "7", text: "Feeling afraid, as if something awful might happen", options: OPTIONS },
  ],
  bands: [
    { min: 0, max: 4, label: "Minimal", meaning: "Few anxiety symptoms." },
    { min: 5, max: 9, label: "Mild", meaning: "Some symptoms. Watch, and ask about them in the interview." },
    { min: 10, max: 14, label: "Moderate", meaning: "At or above the usual point for further assessment." },
    { min: 15, max: 21, label: "Severe", meaning: "Many symptoms on most days. Full assessment needed soon." },
  ],
  extras: [],
  script: [
    {
      title: "Before you start",
      lines: [
        "Use the client's best language and a checked translation.",
        "The time frame is the last two weeks. Say it at the start.",
        "Read the stem and the four answers. Let the client choose.",
      ],
    },
    {
      title: "While they answer",
      lines: [
        "No time limit. It takes one to three minutes.",
        "If an item is unclear, read it again. Do not add examples that steer the answer.",
        "Check for blanks and double ticks before the client leaves. Settle them with the client and initial the change.",
      ],
    },
    {
      title: "Scoring",
      lines: ["Not at all 0, Several days 1, More than half the days 2, Nearly every day 3.", "Add the seven items. The total runs from 0 to 21.", "10 or more is the usual point to look further. Below 10 does not rule anxiety out."],
    },
    {
      title: "Common errors",
      lines: [
        "Calling a high score generalised anxiety disorder. The GAD-7 also rises with panic, social anxiety, trauma, low mood and physical illness.",
        "Treating 9 as no anxiety because it is under 10.",
        "Letting a crisis of the last day stand for two weeks without noting it.",
      ],
    },
  ],
  checks: [
    {
      id: "gad7-a1",
      prompt: "A client in a cardiology clinic scores 16. The heart tests were normal. What do you write?",
      options: [
        { id: "a", text: "\"Severe range on the GAD-7. Anxiety symptoms need a full assessment, including panic.\"" },
        { id: "b", text: "\"Confirms generalised anxiety disorder.\"" },
        { id: "c", text: "\"The palpitations are only anxiety.\"" },
      ],
      answer: "a",
      why: "The score shows how much anxiety is reported, not which disorder, and it cannot clear the body of a cause.",
    },
    {
      id: "gad7-a2",
      prompt: "The client says, \"My son was admitted last night, I am answering for last night only.\"",
      options: [
        { id: "a", text: "Let them, it is more honest." },
        { id: "b", text: "Ask them to think about the last two weeks, and note the new stress in your report." },
        { id: "c", text: "Stop and give the form another day." },
      ],
      answer: "b",
      why: "Keep the time frame so the score means what the bands mean, and write down the new stress because it affects the reading.",
    },
    {
      id: "gad7-a3",
      prompt: "The total is 9. The referring doctor wants a yes or no for anxiety.",
      options: [
        { id: "a", text: "\"No anxiety.\"" },
        { id: "b", text: "\"Mild range, just below the usual point for further assessment. The interview should decide.\"" },
        { id: "c", text: "\"Yes, anxiety disorder.\"" },
      ],
      answer: "b",
      why: "A cut-off is a guide, not a wall. A score near it needs the interview to decide.",
    },
  ],
  protocols: [
    {
      id: "gad7-arjun",
      title: "Arjun, deadlines and worry",
      level: 1,
      client: {
        name: "Arjun Reddy",
        age: "29, man",
        setting: "Workplace counselling service, Hyderabad",
        referral: "Arjun asked for help himself: \"I can't switch off from work worries, even at night.\"",
        observations: "Arjun jiggled his leg through most of the session and checked his phone twice. He spoke fast and laughed at himself when describing his worries.",
      },
      answers: [2, 2, 2, 1, 1, 2, 1],
      expect: { total: 11, band: "Moderate" },
      interpret: {
        prompt: "Which reading is defensible?",
        options: [
          { id: "a", text: "Arjun has generalised anxiety disorder.", ok: false, why: "The score can't diagnose. Duration, control of worry and other causes need the interview." },
          { id: "b", text: "Moderate range, above the usual point for further assessment; worth exploring the worry, its triggers and how long it has lasted.", ok: true, why: "It states the band and what to do next without naming a disorder." },
          { id: "c", text: "Work stress is normal in IT, so this needs nothing.", ok: false, why: "A moderate score with sleep impact deserves a proper look." },
        ],
      },
      report: {
        referral: ["switch off", "work", "worr"],
        observed: ["leg", "phone", "fast", "laughed"],
        model:
          "Arjun scored 11 on the GAD-7, in the moderate range, above the usual point for further assessment. He reported feeling on edge, not being able to stop worrying and worrying about many things on more than half the days in the last two weeks. During the session he jiggled his leg, spoke fast and checked his phone twice. This fits his own concern that he cannot switch off from work worries. The GAD-7 is a self-report screen and cannot name a disorder. I recommend a fuller interview on how long the worry has lasted, what sets it off and his sleep, and a repeat GAD-7 after four sessions.",
      },
    },
    {
      id: "gad7-kavita",
      title: "Kavita, palpitations with clear tests",
      level: 2,
      client: {
        name: "Kavita Iyer",
        age: "52, woman",
        setting: "Cardiology outpatients, Bengaluru",
        referral: "The cardiologist writes: \"Palpitations, ECG and echo normal. Please assess for anxiety.\"",
        observations: "Kavita held her hand on her chest when describing the episodes and asked twice whether her heart was really fine. She was clear and detailed. Episodes come suddenly, peak in minutes, and she now avoids the temple crowd.",
      },
      answers: [3, 2, 3, 2, 2, 1, 3],
      expect: { total: 16, band: "Severe" },
      interpret: {
        prompt: "The score is high. What is the defensible reading?",
        options: [
          { id: "a", text: "Severe generalised anxiety disorder.", ok: false, why: "Sudden episodes that peak in minutes and avoidance of crowds point at panic too. The GAD-7 rises with many anxiety problems." },
          { id: "b", text: "Severe range of anxiety symptoms; the sudden, peaking episodes and avoidance need assessing for panic as well as general worry.", ok: true, why: "It reports the band and uses the observations to direct the next step." },
          { id: "c", text: "The heart is fine, so the palpitations are all in her mind.", ok: false, why: "Normal tests narrow things down but do not prove a cause. Say what the score shows and leave medical review to the doctor." },
        ],
      },
      report: {
        referral: ["palpitation", "cardiolog", "anxiety", "heart"],
        observed: ["chest", "asked", "crowd", "sudden"],
        model:
          "Kavita scored 16 on the GAD-7, in the severe range. She reported feeling on edge, worrying about many things and fearing something awful will happen nearly every day for two weeks. She held her hand to her chest and asked twice whether her heart was fine. She describes sudden episodes that peak within minutes and now avoids crowds. In answer to the cardiologist, anxiety symptoms are high, but the GAD-7 is a screen and does not say which anxiety problem is present. I recommend a structured interview covering panic and worry, and that any new physical symptoms go back to the cardiologist.",
      },
    },
    {
      id: "gad7-sandeep",
      title: "Sandeep, just under the line",
      level: 3,
      client: {
        name: "Sandeep Gill",
        age: "35, man",
        setting: "Paediatric ward family room, Ludhiana",
        referral: "The ward nurse asks: \"Father of a child in the ward, not sleeping, snapping at staff. Is he coping?\"",
        observations: "Sandeep kept looking toward the ward door. He answered politely but briefly. He wrote \"since last night\" across the top of the form before you reminded him of the two week time frame; he then filled it again.",
      },
      intro: "The second, two-week copy is the one to score.",
      answers: [1, 2, 1, 1, 0, 2, 2],
      expect: { total: 9, band: "Mild" },
      interpret: {
        prompt: "His total is 9. Which reading holds up?",
        options: [
          { id: "a", text: "Below 10, so he is not anxious.", ok: false, why: "9 is just under the line. The cut-off guides; it does not rule anxiety out." },
          { id: "b", text: "Mild range, just under the usual point for further assessment, during an acute family stress; support now and check again once the crisis settles.", ok: true, why: "It uses the context and does not over or under read the number." },
          { id: "c", text: "He has an adjustment disorder.", ok: false, why: "That is a diagnosis that needs an interview, not a screen." },
        ],
      },
      report: {
        referral: ["coping", "nurse", "ward", "sleep", "snapping"],
        observed: ["door", "brief", "polite", "last night"],
        model:
          "Sandeep scored 9 on the GAD-7, in the mild range and just under the usual point for further assessment. He reported not being able to stop worrying, irritability and fearing something awful on more than half the days. He first answered for last night only and was asked to think about the last two weeks. He kept looking toward the ward door and answered briefly. To the nurse's question, he is under acute strain while his child is in hospital. A screen taken during a crisis can rise or fall quickly and is not a diagnosis. I recommend brief support on the ward now and a repeat GAD-7 two weeks after discharge.",
      },
    },
  ],
};
