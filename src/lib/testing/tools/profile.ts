import type { ToolDef } from "../types";

/**
 * Reading a T-score profile, an INVENTED multi-scale inventory. REAL
 * (general public knowledge): T-scores have mean 50 and SD 10, T = 50 + 10 x
 * (raw minus mean) / SD; T 65 is a common line for a clinically raised
 * scale; validity scales check missing answers, inconsistent answering,
 * over-reporting and under-reporting, and must be read before the clinical
 * scales. SELF-WRITTEN: the inventory, its scale names, every cut-off
 * (caution and stop points), the means and SDs and the clients. No items,
 * scale content or norms of the MMPI or any published inventory.
 */

export const PROFILE: ToolDef = {
  id: "profile",
  name: "Reading a T-score profile",
  short: "Check the validity scales first, then the elevations, then what not to say.",
  source: "An invented inventory for practice. Cut-offs and norms are practice numbers.",
  kind: "profile",
  raisedAt: 65,
  validity: [
    { id: "MIS", name: "Missing answers", what: "Items left blank or marked twice.", unit: "count", caution: 10, stop: 30 },
    { id: "INC", name: "Inconsistent answering", what: "Similar items answered in opposite ways. High when answering at random or without reading.", unit: "t", caution: 70, stop: 80 },
    { id: "OVR", name: "Over-reporting", what: "Rare complaints endorsed. High with severe distress, a cry for help, or exaggeration.", unit: "t", caution: 80, stop: 100 },
    { id: "UND", name: "Under-reporting", what: "Denying common faults. High when trying to look good, as in custody or job evaluations.", unit: "t", caution: 65 },
  ],
  scales: [
    { id: "BOD", name: "Body worries", what: "Physical complaints and health concern.", mean: 9, sd: 4 },
    { id: "MOO", name: "Low mood", what: "Sadness, hopelessness, low energy.", mean: 12, sd: 5 },
    { id: "WOR", name: "Worry and tension", what: "Worry, nervousness, feeling on edge.", mean: 10, sd: 4 },
    { id: "UNU", name: "Unusual experiences", what: "Odd perceptions or beliefs.", mean: 5, sd: 3 },
    { id: "ANG", name: "Anger", what: "Irritability and angry outbursts.", mean: 8, sd: 3 },
    { id: "SUB", name: "Substance use", what: "Use of alcohol or drugs and its effects.", mean: 4, sd: 3 },
    { id: "SOC", name: "Social withdrawal", what: "Avoiding people, discomfort with others.", mean: 8, sd: 5 },
    { id: "ENE", name: "Energy and excitement", what: "High energy, racing thoughts, little need for sleep.", mean: 11, sd: 4 },
  ],
  script: [
    {
      title: "Before you read the numbers",
      lines: [
        "Check the reading level and the language. A client who cannot read the items well gives a profile that means little.",
        "Note how long it took and how it was done: alone, in a waiting room, rushed, or with breaks.",
        "Know why the test was taken. A custody or job evaluation pulls people to look good; a disability claim can pull the other way.",
      ],
    },
    {
      title: "Order of reading",
      lines: [
        "First the validity scales. Decide: can this profile be read, read with caution, or not at all?",
        "Only then the clinical scales. On this practice form, T 65 or more is raised.",
        "Read raised scales as patterns of self-report, and check each against the interview and history.",
      ],
    },
    {
      title: "Practice cut-offs",
      lines: [
        "Missing answers: 10 or more, caution. 30 or more, cannot be read.",
        "Inconsistent answering: T 70 to 79, caution. T 80 or more, cannot be read.",
        "Over-reporting: T 80 to 99, caution. T 100 or more, cannot be read.",
        "Under-reporting: T 65 or more, caution; raised scales may be fewer than the truth.",
      ],
    },
    {
      title: "Common errors",
      lines: [
        "Reading clinical elevations on a profile that cannot be read.",
        "Turning a raised scale into a diagnosis.",
        "Taking a flat profile under high under-reporting as proof of no problems.",
        "Forgetting that T-scores compare the client to the norm group, which may not match them.",
      ],
    },
  ],
  checks: [
    {
      id: "pr-a1",
      prompt: "Inconsistent answering is T 88. Six clinical scales are raised. What do you report?",
      options: [
        { id: "a", text: "The six raised scales, with a note about inconsistency." },
        { id: "b", text: "That the profile cannot be read, why that may be, and that the clinical scales are not interpreted." },
        { id: "c", text: "Only the two highest scales." },
      ],
      answer: "b",
      why: "Past the stop point, the clinical scales do not mean what they usually mean.",
    },
    {
      id: "pr-a2",
      prompt: "The client asks to take the form home to finish. What do you say?",
      options: [
        { id: "a", text: "Yes, bring it back tomorrow." },
        { id: "b", text: "No; it is completed here, under your supervision, so you know who answered and how." },
      ],
      answer: "b",
      why: "You need to know the conditions. A form done at home could be answered by someone else or with help.",
    },
    {
      id: "pr-a3",
      prompt: "A raw score of 22 on a scale with mean 12 and SD 5. What T-score?",
      options: [
        { id: "a", text: "60" },
        { id: "b", text: "70" },
        { id: "c", text: "72" },
      ],
      answer: "b",
      why: "22 is 2 SDs above the mean. T = 50 + 10 x 2 = 70.",
    },
  ],
  protocols: [
    {
      id: "pr-priya",
      title: "Priya, a readable profile",
      level: 1,
      client: {
        name: "Priya Nair",
        age: "32, woman",
        setting: "Private psychology practice, Kochi",
        referral: "Her GP asks: \"Low mood and withdrawing from friends for months. Personality and mood picture please.\"",
        observations: "Priya read the items carefully in English, took 50 minutes and asked once what a word meant. She was soft spoken and made little eye contact.",
      },
      validity: { MIS: 2, INC: 52, OVR: 61, UND: 45 },
      scales: { BOD: 58, MOO: 74, WOR: 69, UNU: 48, ANG: 55, SUB: 44, SOC: 66, ENE: 41 },
      raw: [
        { scale: "MOO", raw: 24 },
        { scale: "SOC", raw: 16 },
      ],
      expect: { readable: "yes", raised: ["MOO", "WOR", "SOC"], t: [74, 66] },
      interpret: {
        prompt: "Which reading holds up?",
        options: [
          { id: "a", text: "A readable profile with raised low mood, worry and social withdrawal; this fits her referral and needs checking in the interview.", ok: true, why: "Validity first, then the raised scales as self-report, then the check." },
          { id: "b", text: "She has depression with social anxiety disorder.", ok: false, why: "Raised scales describe what she reports. Diagnosis comes from the interview." },
          { id: "c", text: "Body worries at 58 shows health anxiety.", ok: false, why: "58 is under the raised line on this form." },
        ],
      },
      report: {
        referral: ["low mood", "withdraw", "friends", "gp"],
        observed: ["careful", "50 minutes", "eye contact", "soft"],
        model:
          "Priya completed the practice inventory carefully in English in 50 minutes. All validity scales were in range, so the profile can be read. Three clinical scales are raised at T 65 or more: Low mood at T 74, Worry and tension at T 69 and Social withdrawal at T 66. She was soft spoken and made little eye contact. These fit the GP's concern about low mood and withdrawing from friends. Raised scales describe what she reports about herself and do not make a diagnosis, and these are practice norms. I recommend a clinical interview to check these areas, and a mood measure to track change.",
      },
    },
    {
      id: "pr-deepak",
      title: "Deepak, nine minutes in the waiting room",
      level: 2,
      client: {
        name: "Deepak Yadav",
        age: "22, man",
        setting: "District hospital psychiatry outpatients, Patna",
        referral: "The psychiatrist asks: \"Odd behaviour at home per family. Please do a personality profile.\"",
        observations: "Deepak studied in Hindi medium and was given the English form in the waiting room. He finished in nine minutes. Later in the interview he was calm, logical and denied odd experiences.",
      },
      validity: { MIS: 4, INC: 88, OVR: 92, UND: 50 },
      scales: { BOD: 78, MOO: 81, WOR: 76, UNU: 83, ANG: 72, SUB: 68, SOC: 79, ENE: 70 },
      raw: [
        { scale: "UNU", raw: 15 },
        { scale: "BOD", raw: 20 },
      ],
      expect: { readable: "no", raised: ["BOD", "MOO", "WOR", "UNU", "ANG", "SUB", "SOC", "ENE"], t: [83, 78] },
      interpret: {
        prompt: "Every clinical scale is raised. Which reading holds up?",
        options: [
          { id: "a", text: "Inconsistent answering is past the stop point, likely from language and rushing, so the clinical scales are not read; repeat in Hindi under supervision if still needed.", ok: true, why: "It stops at validity and gives a likely reason and a fix." },
          { id: "b", text: "Unusual experiences at T 83 supports psychosis.", ok: false, why: "On a profile that cannot be read, no clinical scale can be read." },
          { id: "c", text: "He is exaggerating to get attention.", ok: false, why: "Random or careless answering, here likely from the language, is far more likely than a motive you cannot know." },
        ],
      },
      report: {
        referral: ["odd", "family", "personality", "psychiatrist"],
        observed: ["nine minutes", "hindi", "waiting room", "calm"],
        model:
          "Deepak completed the practice inventory in English, which is not his language of study, in nine minutes in the waiting room. Inconsistent answering was T 88, past the stop point, and over-reporting was T 92. The profile cannot be read, so the clinical scales are not interpreted, even though all are raised. In the interview he was calm and logical. The likely reason is language and rushing, not a symptom. In answer to the psychiatrist, this profile gives no information about odd behaviour. I recommend relying on the interview and family history, and if a profile is still needed, giving a Hindi version under supervision.",
      },
    },
    {
      id: "pr-anjali",
      title: "Anjali, a custody evaluation",
      level: 3,
      client: {
        name: "Anjali Kapoor",
        age: "38, woman",
        setting: "Family court referral, Delhi",
        referral: "The family court counsellor asks: \"Any psychological concerns relevant to parenting?\"",
        observations: "Anjali was well prepared, smiling and formal. She left several items blank, saying they were \"too personal\". She said she has \"never once lost her temper\" with her children.",
      },
      validity: { MIS: 12, INC: 55, OVR: 44, UND: 74 },
      scales: { BOD: 47, MOO: 52, WOR: 58, UNU: 45, ANG: 67, SUB: 49, SOC: 50, ENE: 55 },
      raw: [
        { scale: "ANG", raw: 13 },
        { scale: "WOR", raw: 13 },
      ],
      expect: { readable: "caution", raised: ["ANG"], t: [67, 58] },
      interpret: {
        prompt: "Which reading holds up?",
        options: [
          { id: "a", text: "Read with caution: high under-reporting and many blanks mean problems may be understated; Anger is raised even so, which needs careful checking; no conclusion about parenting from the profile alone.", ok: true, why: "It names both caution flags and reads the one elevation carefully." },
          { id: "b", text: "Only one raised scale, so there are no concerns.", ok: false, why: "Under-reporting at T 74 means a flat profile may hide problems." },
          { id: "c", text: "Raised Anger means she is an unfit parent.", ok: false, why: "A scale score cannot answer a parenting question. It is one piece among the interview, observation and other sources." },
        ],
      },
      report: {
        referral: ["parenting", "court", "custody", "children"],
        observed: ["smiling", "formal", "blank", "too personal", "temper"],
        model:
          "Anjali completed the practice inventory for a family court evaluation. She left 12 items blank, calling them too personal, and under-reporting was T 74, so the profile is read with caution: problems may be understated, as is common when people want to make a good impression. Even so, Anger is raised at T 67; no other clinical scale is at T 65 or more. She was smiling and formal and said she has never lost her temper with her children. In answer to the counsellor, this profile alone cannot answer questions about parenting. I recommend checking anger in the interview and with other informants, and observing parent and child together, before any opinion is given.",
      },
    },
  ],
};
