import type { ToolDef } from "../types";

/**
 * Digit span, a Wechsler-style ANALOGUE. REAL (general knowledge of how
 * digit span tasks work): two trials per length, one digit a second, stop
 * after both trials of a length are failed, one point per correct trial,
 * backward repeats in reverse order, scaled scores with mean 10 and SD 3 and
 * their usual percentile ranks. SELF-WRITTEN: every sequence, the form
 * length, the clients, and the norms (means, SDs, age bands, the plus or
 * minus 2 band). These are practice numbers, not any published test's
 * items or norms.
 */

export const DIGIT_SPAN: ToolDef = {
  id: "digit-span",
  name: "Digit span (practice form)",
  short: "Repeat digits forward and backward. Score each trial, stop at the right place.",
  source: "Practice form written for this lab. The sequences and norms are not from any published test.",
  kind: "span",
  forward: [
    ["3 8", "6 1"],
    ["5 2 9", "7 4 1"],
    ["8 3 6 1", "2 9 5 7"],
    ["4 1 7 3 9", "6 2 8 5 1"],
    ["3 9 1 6 4 8", "7 2 5 9 3 6"],
    ["5 8 2 7 1 4 9", "9 3 6 1 8 2 5"],
    ["1 6 3 9 5 2 8 4", "4 9 2 6 1 7 3 8"],
    ["7 2 8 4 1 9 5 3 6", "2 5 9 3 7 1 6 4 8"],
  ],
  backward: [
    ["4 7", "9 2"],
    ["3 8 5", "6 1 9"],
    ["7 2 9 4", "5 8 3 6"],
    ["8 1 6 3 9", "2 7 4 9 5"],
    ["6 3 9 1 7 4", "9 5 2 8 3 1"],
    ["4 9 1 7 3 8 2", "3 6 8 2 9 5 1"],
    ["8 2 6 4 9 1 5 7", "5 3 7 1 8 6 2 9"],
  ],
  norms: [
    { band: "16 to 29", from: 16, to: 29, mean: 18, sd: 4 },
    { band: "30 to 49", from: 30, to: 49, mean: 17, sd: 4 },
    { band: "50 to 69", from: 50, to: 69, mean: 15, sd: 4 },
    { band: "70 and over", from: 70, to: 120, mean: 13, sd: 4 },
  ],
  script: [
    {
      title: "Before you start",
      lines: [
        "Quiet room, no phone, client facing you. Do not let them see your form.",
        "Forward: \"I am going to say some numbers. Listen carefully, and when I stop, say them back to me in the same order.\"",
        "Backward: \"Now say them backwards. If I say 7 1, you say 1 7.\" Give one practice item and correct it if needed.",
      ],
    },
    {
      title: "Timing",
      lines: [
        "Say one digit each second, in an even voice. Drop your voice slightly on the last digit.",
        "Never group digits like a phone number. Never repeat a sequence, even if asked. Say, \"Just give it your best try.\"",
      ],
    },
    {
      title: "Discontinue",
      lines: [
        "Give both trials of every length, even if trial 1 is passed.",
        "Stop after both trials of one length are failed. Then move to backward, or end.",
        "Anything given after the stop point does not count, even if it is right.",
      ],
    },
    {
      title: "Scoring",
      lines: [
        "1 for a trial said exactly right, 0 for anything else: a missed digit, an extra digit, two digits swapped, or forward order on a backward item.",
        "Raw forward and raw backward are the sums of their trials. Total raw is the two added.",
        "Longest span is the length of the longest trial passed, forward and backward separately.",
      ],
    },
    {
      title: "Common errors",
      lines: ["Counting a swapped pair as right because all the digits were there.", "Going on past two failures, then counting the later passes.", "Saying digits too fast or in groups."],
    },
  ],
  checks: [
    {
      id: "ds-a1",
      prompt: "The client says, \"Can you say that again?\" after a five-digit sequence.",
      options: [
        { id: "a", text: "Repeat it once, slowly." },
        { id: "b", text: "\"Just give it your best try,\" and score what they say." },
        { id: "c", text: "Skip that trial." },
      ],
      answer: "b",
      why: "Repeating the sequence changes the task. Encourage a try and score it.",
    },
    {
      id: "ds-a2",
      prompt: "Both trials of the six-digit item are failed. What next?",
      options: [
        { id: "a", text: "Give the seven-digit item in case they do better." },
        { id: "b", text: "Stop forward and start backward." },
        { id: "c", text: "Give the six-digit item again." },
      ],
      answer: "b",
      why: "Two failed trials at one length is the stop rule.",
    },
    {
      id: "ds-a3",
      prompt: "Item: 4 1 7 3 9. The client says 4 1 3 7 9. Score?",
      options: [
        { id: "a", text: "1, all the digits are there" },
        { id: "b", text: "0, two digits are swapped" },
      ],
      answer: "b",
      why: "Order matters. A swap is a failed trial.",
    },
    {
      id: "ds-a4",
      prompt: "You read the digits fast because the client seemed bored. What is the problem?",
      options: [
        { id: "a", text: "None, faster is harder, so the score is safe." },
        { id: "b", text: "The pace is part of the task. A different pace makes the norms meaningless." },
      ],
      answer: "b",
      why: "The norms assume one digit a second. Change the pace and the comparison no longer holds.",
    },
  ],
  protocols: [
    {
      id: "ds-rohan",
      title: "Rohan, after a head bump",
      level: 1,
      client: {
        name: "Rohan Mehta",
        age: "24, man",
        setting: "Neurology outpatients, Pune",
        referral: "The neurologist asks: \"Mild head injury in a bike fall three weeks ago. Complains he forgets things. Attention screen please.\"",
        observations: "Rohan was alert and cooperative. He closed his eyes to listen on the longer items and gave answers clearly.",
      },
      ageYears: 24,
      forward: [
        ["3 8", "6 1"],
        ["5 2 9", "7 4 1"],
        ["8 3 6 1", "2 9 5 7"],
        ["4 1 7 3 9", "6 2 8 5 1"],
        ["3 9 1 6 4 8", "7 2 5 9 3 6"],
        ["5 8 2 7 1 4 9", "9 3 6 8 1 2 5"],
        ["1 6 3 9 2 5 8 4", "4 9 2 6 7 1 3 8"],
        [null, null],
      ],
      backward: [
        ["7 4", "2 9"],
        ["5 8 3", "9 1 6"],
        ["4 9 2 7", "6 3 8 5"],
        ["9 3 6 1 8", "5 9 4 2 7"],
        ["4 7 1 9 6 3", "1 3 8 5 2"],
        [null, null],
        [null, null],
      ],
      expect: { forward: 11, backward: 7, total: 18, longestForward: 7, longestBackward: 5, scaled: 10 },
      interpret: {
        prompt: "Which reading holds up?",
        options: [
          { id: "a", text: "Average for his age on this practice form, with a usual gap between forward and backward; attention for digits does not look reduced, though one task cannot settle his memory complaint.", ok: true, why: "It reports the level, compares forward and backward, and keeps to what one task can show." },
          { id: "b", text: "His memory is normal, so the head injury did no harm.", ok: false, why: "Digit span is a short attention and working memory task. It cannot clear memory in general or rule out injury effects." },
          { id: "c", text: "His forward span is 7, so his working memory is above average.", ok: false, why: "Longest span is not the scaled score, and forward span leans more on attention than working memory." },
        ],
      },
      report: {
        referral: ["forget", "head", "attention", "neurolog"],
        observed: ["alert", "cooperative", "closed his eyes", "clear"],
        model:
          "Rohan completed the practice digit span form. His total raw score of 18, 11 forward and 7 backward, gives a practice scaled score of 10, at the 50th percentile, in the average range for his age band, with a 90% band of 8 to 12. His longest spans were 7 forward and 5 backward, a usual gap. He was alert and cooperative and closed his eyes to listen on longer items. On this task, attention for digits does not look reduced. A single short task cannot answer his complaint of forgetting things, and these are practice norms. In answer to the neurologist, I recommend a fuller memory assessment if his complaints continue.",
      },
    },
    {
      id: "ds-harish",
      title: "Harish, the examiner kept going",
      level: 2,
      client: {
        name: "Harish Iyer",
        age: "63, man",
        setting: "Memory clinic, Coimbatore",
        referral: "The geriatrician asks: \"Retired bank clerk, family notice he repeats questions. Attention and working memory?\"",
        observations: "Harish was polite and tried hard. He sighed after the longer items and said, \"I used to be good with numbers.\" A trainee gave the form and wrote down everything he said.",
      },
      ageYears: 63,
      forward: [
        ["3 8", "6 1"],
        ["5 2 9", "7 4 1"],
        ["8 3 6 1", "2 9 5 7"],
        ["4 1 7 3 9", "6 2 8 1 5"],
        ["3 9 6 1 4 8", "7 2 5 3 9 6"],
        ["5 8 2 7 4 1 9", "9 3 6 1 8 2 5"],
        [null, null],
        [null, null],
      ],
      backward: [
        ["7 4", "2 9"],
        ["5 8 3", "6 1 9"],
        ["4 2 9 7", "6 8 3 5"],
        [null, null],
        [null, null],
        [null, null],
        [null, null],
      ],
      expect: { forward: 7, backward: 3, total: 10, longestForward: 5, longestBackward: 3, scaled: 6 },
      interpret: {
        prompt: "Which reading holds up?",
        options: [
          { id: "a", text: "Below average for his age on this practice form, with backward weaker than forward; worth a full memory and thinking assessment, not a conclusion.", ok: true, why: "It reports the level and the pattern and asks for the right next step." },
          { id: "b", text: "He has dementia.", ok: false, why: "One task cannot diagnose dementia. Mood, hearing, sleep, medicines and education all affect digit span." },
          { id: "c", text: "He passed one seven-digit trial, so his span is really 7.", ok: false, why: "That trial came after the stop point and does not count." },
        ],
      },
      report: {
        referral: ["repeat", "working memory", "attention", "geriatric"],
        observed: ["polite", "sigh", "tried", "numbers"],
        model:
          "Harish completed the practice digit span form. His total raw score of 10, 7 forward and 3 backward, gives a practice scaled score of 6, at the 9th percentile for his age band, below average, with a 90% band of 4 to 8. His longest spans were 5 forward and 3 backward. One seven-digit trial was given after the stop point and was not counted. He tried hard, sighed after longer items and said he used to be good with numbers. In answer to the geriatrician, attention and working memory for digits are below what is expected for his age on this task. One task cannot diagnose a memory disorder, and mood, hearing and medicines can all lower the score. I recommend a full memory and thinking assessment with standard tests and a check of his mood.",
      },
    },
    {
      id: "ds-ayesha",
      title: "Ayesha, swaps and extras",
      level: 3,
      client: {
        name: "Ayesha Khan",
        age: "19, woman",
        setting: "College counselling centre, Bhopal",
        referral: "Ayesha asks: \"I lose track in lectures. Do I have ADHD?\"",
        observations: "Ayesha shifted in her chair, asked once for a sequence to be repeated (it was not) and laughed at her mistakes. She stayed with the task to the end.",
      },
      ageYears: 19,
      forward: [
        ["3 8", "6 1"],
        ["5 2 9", "7 4 1"],
        ["8 3 6 1", "2 9 5 7"],
        ["4 1 7 3 9", "6 2 8 5 1"],
        ["3 9 6 1 4 8", "7 2 5 9 3 6"],
        ["5 8 2 7 1 4 4 9", "9 3 6 1 8 2 5"],
        ["1 6 3 5 9 2 8 4", "4 9 2 6 7 3 8"],
        [null, null],
      ],
      backward: [
        ["7 4", "2 9"],
        ["5 8 3", "9 1 6"],
        ["4 9 2 7", "6 3 8 5"],
        ["9 3 6 8 1", "5 9 4 7 2"],
        ["4 7 1 9 3 6", "1 3 2 8 5 9"],
        ["2 8 7 3 1 9 4", "1 5 9 8 2 6"],
        [null, null],
      ],
      expect: { forward: 10, backward: 8, total: 18, longestForward: 7, longestBackward: 6, scaled: 10 },
      interpret: {
        prompt: "Which reading holds up?",
        options: [
          { id: "a", text: "Average for her age on this practice form; this does not support or rule out ADHD, which needs a full developmental history and rating scales from more than one setting.", ok: true, why: "It answers her question honestly: one task cannot decide it." },
          { id: "b", text: "Her restlessness in the chair shows she has ADHD.", ok: false, why: "A single behaviour in one session is not evidence for a diagnosis." },
          { id: "c", text: "Average digit span rules out ADHD.", ok: false, why: "Many people with ADHD score in the average range on digit span." },
        ],
      },
      report: {
        referral: ["adhd", "lecture", "track"],
        observed: ["shifted", "laughed", "repeat", "stayed"],
        model:
          "Ayesha completed the practice digit span form. Her total raw score of 18, 10 forward and 8 backward, gives a practice scaled score of 10, at the 50th percentile, in the average range for her age, with a 90% band of 8 to 12. Her longest spans were 7 forward and 6 backward. Her errors were swapped and added digits on longer items. She shifted in her chair, asked once for a repeat and laughed at her mistakes, but stayed with the task. In answer to her question, this result neither supports nor rules out ADHD; one task cannot decide it, and these are practice norms. I recommend a full assessment with a developmental history and rating scales from more than one setting.",
      },
    },
  ],
};
