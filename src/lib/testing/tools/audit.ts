import type { ToolDef } from "../types";

/**
 * AUDIT. REAL: the ten items, the answer options and points (items 1 to 8
 * scored 0 to 4; items 9 and 10 scored 0, 2 or 4), the interview skip rules,
 * the four risk zones (0 to 7, 8 to 15, 16 to 19, 20 to 40) and the action
 * for each zone, from the World Health Organization's manual. LICENCE: the
 * WHO allows free reproduction but not use in conjunction with commercial
 * purposes; this is a paid course, so the tool stays OFF (tools/index.ts)
 * until the owner has WHO permission. The standard drink is 10 g of pure alcohol, the manual's
 * default. SELF-WRITTEN: the Indian drink conversions (worked from volume,
 * strength and 0.789 g per ml), the clients, the checks, the interpretations
 * and the model paragraphs.
 */

const OFTEN = [
  { label: "Never", points: 0 },
  { label: "Monthly or less", points: 1 },
  { label: "2 to 4 times a month", points: 2 },
  { label: "2 to 3 times a week", points: 3 },
  { label: "4 or more times a week", points: 4 },
];
const HOWMANY = [
  { label: "1 or 2", points: 0 },
  { label: "3 or 4", points: 1 },
  { label: "5 or 6", points: 2 },
  { label: "7, 8, or 9", points: 3 },
  { label: "10 or more", points: 4 },
];
const FREQ = [
  { label: "Never", points: 0 },
  { label: "Less than monthly", points: 1 },
  { label: "Monthly", points: 2 },
  { label: "Weekly", points: 3 },
  { label: "Daily or almost daily", points: 4 },
];
const HARM = [
  { label: "No", points: 0 },
  { label: "Yes, but not in the last year", points: 2 },
  { label: "Yes, during the last year", points: 4 },
];

export const AUDIT: ToolDef = {
  id: "audit",
  name: "AUDIT",
  short: "Questions on drinking, asked as an interview.",
  source: "Real items and real zones from the World Health Organization, used with permission. The clients are made up.",
  kind: "rating",
  stem: "Interview form. One standard drink is 10 g of pure alcohol. Turn what the client says into standard drinks before you choose an answer.",
  items: [
    { id: "1", text: "How often do you have a drink containing alcohol?", options: OFTEN },
    { id: "2", text: "How many drinks containing alcohol do you have on a typical day when you are drinking?", options: HOWMANY },
    { id: "3", text: "How often do you have six or more drinks on one occasion?", options: FREQ },
    { id: "4", text: "How often during the last year have you found that you were not able to stop drinking once you had started?", options: FREQ },
    { id: "5", text: "How often during the last year have you failed to do what was normally expected from you because of drinking?", options: FREQ },
    { id: "6", text: "How often during the last year have you needed a first drink in the morning to get yourself going after a heavy drinking session?", options: FREQ },
    { id: "7", text: "How often during the last year have you had a feeling of guilt or remorse after drinking?", options: FREQ },
    { id: "8", text: "How often during the last year have you been unable to remember what happened the night before because you had been drinking?", options: FREQ },
    { id: "9", text: "Have you or someone else been injured as a result of your drinking?", options: HARM },
    { id: "10", text: "Has a relative or friend or a doctor or another health worker been concerned about your drinking or suggested you cut down?", options: HARM },
  ],
  bands: [
    { min: 0, max: 7, label: "Zone I", meaning: "Lower risk." },
    { min: 8, max: 15, label: "Zone II", meaning: "Hazardous drinking." },
    { min: 16, max: 19, label: "Zone III", meaning: "Harmful drinking." },
    { min: 20, max: 40, label: "Zone IV", meaning: "Possible dependence." },
  ],
  actions: {
    "Zone I": "Alcohol education",
    "Zone II": "Simple advice",
    "Zone III": "Simple advice, brief counselling and continued monitoring",
    "Zone IV": "Referral to a specialist for diagnostic evaluation and treatment",
  },
  extras: ["audit-c"],
  script: [
    {
      title: "Before you start",
      lines: [
        "Ask in a plain, non-judging way. Say you ask everyone these questions.",
        "Start by saying the questions are about the past year. Items 9 and 10 also have an answer for earlier than that.",
        "Have the drink table ready. People say pegs, quarters, bottles and glasses, not standard drinks.",
      ],
    },
    {
      title: "Standard drinks, Indian sizes",
      lines: [
        "One standard drink is 10 g of pure alcohol.",
        "Whisky, rum, vodka or brandy at 42.8%: one small peg of 30 ml is about 1 drink. A large peg of 60 ml is 2. A quarter bottle of 180 ml is about 6. A full 750 ml bottle is about 25.",
        "Beer at 5%: a 330 ml can is about 1.3 drinks. A 650 ml bottle is about 2.5.",
        "Strong beer at 8%: a 650 ml bottle is about 4 drinks.",
        "Wine at 12%: a 150 ml glass is about 1.4 drinks.",
        "Country liquor varies a lot in strength. Ask the brand or read the label, then work it out: ml times strength as a decimal (42.8% is 0.428) times 0.789 gives grams. Divide by 10 for standard drinks.",
      ],
    },
    {
      title: "Skip rules",
      lines: [
        "If item 1 is Never, skip to items 9 and 10.",
        "If items 2 and 3 add up to 0, skip to items 9 and 10.",
        "Skipped items score 0. Do not score things the client mentioned in passing for items you skipped.",
      ],
    },
    {
      title: "Scoring",
      lines: [
        "Items 1 to 8 score 0 to 4 in order of the answers.",
        "Items 9 and 10 score 0, 2 or 4. There is no 1 or 3.",
        "Add all ten. The total runs from 0 to 40. Items 1 to 3 together are the consumption part and are worth noting on their own.",
      ],
    },
    {
      title: "Common errors",
      lines: [
        "Scoring items 9 and 10 as 0, 1, 2.",
        "Taking \"3 pegs\" as 3 drinks without asking the peg size.",
        "Telling someone with morning drinking and shaking to stop suddenly on their own. Withdrawal can be dangerous; they need a doctor.",
        "Calling Zone IV alcohol dependence. The zone says a diagnostic assessment is needed.",
      ],
    },
  ],
  checks: [
    {
      id: "audit-a1",
      prompt: "\"I have two large pegs most evenings.\" How many standard drinks is that on a typical day?",
      options: [
        { id: "a", text: "2" },
        { id: "b", text: "About 4" },
        { id: "c", text: "About 6" },
      ],
      answer: "b",
      why: "A large peg is 60 ml, about 2 standard drinks. Two of them is about 4, so item 2 is \"3 or 4\".",
    },
    {
      id: "audit-a2",
      prompt: "Item 1 is Never. The client then says they used to drink heavily years ago. What do you ask next?",
      options: [
        { id: "a", text: "Items 2 to 8 about those years." },
        { id: "b", text: "Skip to items 9 and 10." },
        { id: "c", text: "Stop the interview." },
      ],
      answer: "b",
      why: "The skip rule takes you to items 9 and 10, which do cover the past (\"Yes, but not in the last year\"). Note the history in the report.",
    },
    {
      id: "audit-a3",
      prompt: "A client drinks every morning to stop his hands shaking. He wants to stop drinking from tomorrow, alone at home.",
      options: [
        { id: "a", text: "Praise the plan and book a review in a month." },
        { id: "b", text: "Explain that stopping suddenly can be dangerous, and arrange a medical review before he stops." },
        { id: "c", text: "Tell him to halve his drinks." },
      ],
      answer: "b",
      why: "Morning drinking with shaking suggests withdrawal. Sudden stopping can bring fits or delirium, so a doctor must plan it.",
    },
    {
      id: "audit-a4",
      prompt: "Item 10: \"My doctor told me two years ago to cut down.\" How does it score?",
      options: [
        { id: "a", text: "1" },
        { id: "b", text: "2" },
        { id: "c", text: "4" },
      ],
      answer: "b",
      why: "\"Yes, but not in the last year\" scores 2. Items 9 and 10 use 0, 2 and 4 only.",
    },
  ],
  protocols: [
    {
      id: "audit-mahesh",
      title: "Mahesh, weekends and weddings",
      level: 1,
      client: {
        name: "Mahesh Patil",
        age: "44, man",
        setting: "General medicine outpatients, Nashik",
        referral: "The physician writes: \"Recurrent gastritis. Please screen for alcohol use.\"",
        observations: "Mahesh was friendly and joked that \"everyone drinks at weddings\". He looked away when asked about his doctor's advice. No tremor or smell of alcohol.",
      },
      answers: [3, 1, 2, 0, 1, 0, 1, 0, 0, 2],
      said: [
        "\"Saturday and Sunday, every week.\"",
        "\"Usually three small pegs of whisky.\" (30 ml each)",
        "\"At weddings and festivals, maybe once a month, I go past six pegs.\"",
        "\"No, I can stop.\"",
        "\"Once or twice this year I missed the Monday shop opening.\"",
        "\"Never.\"",
        "\"Sometimes after a wedding, not even every month.\"",
        "\"No.\"",
        "\"No one has been hurt.\"",
        "\"My doctor said last month to cut down because of my stomach.\"",
      ],
      expect: { total: 12, band: "Zone II", auditC: 6 },
      interpret: {
        prompt: "Which reading is defensible?",
        options: [
          { id: "a", text: "Zone II, hazardous drinking: simple advice, linked to his gastritis, and a recheck.", ok: true, why: "It names the zone and its action and ties it to the referral." },
          { id: "b", text: "He is alcohol dependent.", ok: false, why: "Nothing here shows dependence, and the AUDIT does not diagnose." },
          { id: "c", text: "Weekend drinking is normal, so no advice is needed.", ok: false, why: "A total of 12 is Zone II. Simple advice is the action." },
        ],
      },
      report: {
        referral: ["gastritis", "stomach", "physician", "alcohol"],
        observed: ["joked", "looked away", "friendly", "tremor"],
        model:
          "Mahesh scored 12 on the AUDIT, in Zone II, which points to hazardous drinking. He drinks on two days a week, usually about three standard drinks, and has six or more about once a month at weddings and festivals; his consumption items add to 6. His doctor advised cutting down last month. He joked that everyone drinks at weddings and looked away when asked about that advice. To the physician's question, his drinking may add to his gastritis. The AUDIT is a screen and does not diagnose. I recommend simple advice on cutting down, linked to his stomach, and a repeat AUDIT at his next visit.",
      },
    },
    {
      id: "audit-joseph",
      title: "Joseph, a drink in the morning",
      level: 3,
      client: {
        name: "Joseph D'Souza",
        age: "52, man",
        setting: "Hepatology outpatients, Goa",
        referral: "The liver specialist writes: \"Raised liver enzymes. Please assess his drinking.\"",
        observations: "Joseph's hands shook slightly as he held his cup of tea. He was sweating in an air-conditioned room. He said he wants to \"stop from tomorrow, by myself\".",
      },
      answers: [4, 3, 4, 3, 2, 4, 3, 2, 1, 2],
      said: [
        "\"Every day.\"",
        "\"One 650 ml strong beer, then two large pegs of whisky.\"",
        "\"Most days, I suppose.\"",
        "\"Once I start, most weekends I can't stop.\"",
        "\"Maybe once a month I miss work.\"",
        "\"These last three months, a small one in the morning most days or the shaking won't stop.\"",
        "\"Every week I feel bad about it.\"",
        "\"About once a month I can't remember getting home.\"",
        "\"I fell off my scooter after drinking, two years ago.\"",
        "\"My wife and this doctor, this year.\"",
      ],
      expect: { total: 31, band: "Zone IV", auditC: 11 },
      interpret: {
        prompt: "What is the defensible reading and the safe next step?",
        options: [
          { id: "a", text: "Zone IV, possible dependence; the morning drinking, shaking and sweating suggest withdrawal, so he needs a medical review before stopping, and referral to a specialist for diagnostic evaluation and treatment.", ok: true, why: "It names the zone and the WHO action and puts his safety first." },
          { id: "b", text: "Support his plan to stop alone from tomorrow.", ok: false, why: "Sudden stopping with withdrawal signs can bring fits or delirium. A doctor must plan it." },
          { id: "c", text: "He has alcohol dependence syndrome.", ok: false, why: "Zone IV says a diagnostic assessment is needed. The diagnosis comes from that assessment." },
          { id: "d", text: "Ask the doctor to give him a particular medicine for withdrawal.", ok: false, why: "Recommend an urgent medical review. Which medicine, if any, is the doctor's decision." },
        ],
      },
      report: {
        referral: ["liver", "enzyme", "drinking", "specialist"],
        observed: ["shook", "shaking", "sweat", "tremor", "tomorrow"],
        model:
          "Joseph scored 31 on the AUDIT, in Zone IV. He drinks every day, about eight standard drinks on a typical day, and his consumption items add to 11. He described a morning drink most days for three months to stop shaking, and his hands shook and he was sweating during the session. He fell from his scooter after drinking two years ago, and his wife and doctor have raised concern this year. In answer to the liver specialist, his drinking is at a level that needs a diagnostic assessment for dependence; the AUDIT does not make that diagnosis. Because he plans to stop alone tomorrow and shows possible withdrawal signs, I advised against stopping suddenly without medical care and recommend an urgent medical review and referral to a de-addiction specialist.",
      },
    },
    {
      id: "audit-anil",
      title: "Anil, a fall at a wedding",
      level: 2,
      client: {
        name: "Anil Verma",
        age: "61, man",
        setting: "Orthopaedic follow up clinic, Jaipur",
        referral: "The orthopaedic surgeon writes: \"Wrist fracture after a fall at a wedding. Was alcohol involved?\"",
        observations: "Anil was relaxed and open. He said he \"hardly drinks\" and that two drinks at the wedding were \"more than usual\". His daughter nodded along.",
      },
      intro: "The interviewer followed the skip rule. Look at which items were asked.",
      answers: [1, 0, 0, null, null, null, null, null, 2, 0],
      said: [
        "\"Only at functions, maybe once in two months.\"",
        "\"One or two small pegs.\"",
        "\"Never that many.\"",
        "Not asked (skip rule). He added that he sometimes feels silly after a function.",
        "Not asked (skip rule).",
        "Not asked (skip rule).",
        "Not asked (skip rule).",
        "Not asked (skip rule).",
        "\"Yes, this fall at the wedding, three months ago, after two pegs.\"",
        "\"No one has said anything.\"",
      ],
      expect: { total: 5, band: "Zone I", auditC: 1 },
      interpret: {
        prompt: "His total is low. What is the defensible reading?",
        options: [
          { id: "a", text: "Zone I; even so, an injury after drinking this year is worth a word of advice, given his age and fall.", ok: true, why: "It names the zone and does not ignore the injury item." },
          { id: "b", text: "Zone I, so alcohol played no part in the fall.", ok: false, why: "The AUDIT cannot rule out a part in one event. He himself links the fall to drinking." },
          { id: "c", text: "His comment about feeling silly should add to item 7.", ok: false, why: "Item 7 was skipped by rule and scores 0. You can mention the comment in words." },
        ],
      },
      report: {
        referral: ["fall", "fracture", "wrist", "wedding", "surgeon"],
        observed: ["relaxed", "open", "daughter", "hardly"],
        model:
          "Anil scored 5 on the AUDIT, in Zone I, the lower risk zone. He drinks about once in two months, one or two standard drinks at a time, and his consumption items add to 1, so items 4 to 8 were skipped by rule. He scored 4 on item 9 because the fall that broke his wrist three months ago came after two pegs at a wedding. He was relaxed and open, and his daughter agreed with his account. To the surgeon's question, alcohol may have played a part in this one fall, though his usual drinking is low. The AUDIT is a screen and cannot settle the cause of the fall. I recommend brief alcohol education, including how even small amounts can raise the risk of falls at his age.",
      },
    },
  ],
};
