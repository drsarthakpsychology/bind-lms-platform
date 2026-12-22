/**
 * Case files, set K: questions from the court and the police, five long
 * patterns of personality, four losses, four breaks in memory or self, and
 * two reactions to stress. Original teaching cases; names, places and
 * details are invented. Server only.
 */
import type { CaseFile } from "./types";

export const CASES_K: CaseFile[] = [
  // ── Forensic ────────────────────────────────────────────────────────────
  {
    id: "cf-61",
    title: "Can he follow his own trial?",
    patient: "Shankar Yadav, 34, daily wage worker",
    setting: "Forensic psychiatry unit, central jail hospital, Bhopal",
    topic: "forensic",
    level: 4,
    opening: [
      "Magistrate's order: 'The accused, charged with theft, talks irrelevantly in court. Report whether he can understand the proceedings and instruct his lawyer.'",
      "Jail officer: 'He talks to the wall at night and says the judge is part of a plan against him.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview in the unit", from: "Psychology intern", key: true, lines: [
        "Asked what he is charged with, he says 'they put a chip in me so the judge can read my mind'.",
        "Cannot say what a lawyer does or what pleading guilty means, even after simple explanation.",
        "Hears voices commenting on him; speech drifts from topic to topic.",
      ] },
      { id: "old", kind: "old-notes", title: "District hospital card", from: "Psychiatry OPD, 2023", key: true, lines: [
        "Seen with voices and fixed beliefs of being controlled for three years. Improved on risperidone.",
        "Stopped tablets eight months ago, family says.",
      ] },
      { id: "fam", kind: "family", title: "Call with his sister", from: "Social worker", lines: [
        "'When he takes medicine he works and talks well. Off it, he talks to himself and wanders.'",
        "'He took a phone from a shop because he said it was sending signals about him.'",
      ] },
      { id: "nurse", kind: "nurse", title: "Night observations", from: "Unit nurse", lines: [
        "Awake till 3 am, laughs and talks alone. Eats if food is brought.",
      ] },
      { id: "lab", kind: "lab", title: "Blood and urine tests", from: "Laboratory", lines: [
        "Drug screen negative. Blood counts, sugar, thyroid normal.",
      ] },
      { id: "effort", kind: "scale", title: "Effort and symptom checks", from: "Clinical psychologist", lines: [
        "Effort tests within normal limits. No pattern of exaggerated or rare symptoms.",
      ] },
      { id: "police", kind: "police", title: "Arrest memo", from: "Station house officer", lines: [
        "Picked up phone from counter and walked out slowly. Did not run. Said 'this phone is mine, it talks about me'.",
      ] },
    ],
    options: [
      { id: "unfit", label: "Unfit for trial now, from active psychosis", why: "Right. He has schizophrenia with active voices and delusions after stopping treatment, and he cannot understand the charge, the lawyer's role or a plea, even with help. Effort tests are normal, so this is not feigned. The court should be told he is unfit for now and should be treated, with review once he improves." },
      { id: "fit", label: "Fit for trial, as he knows he is in a court room", why: "Knowing he is in a court is not enough. He must understand the charge and the process and be able to instruct his lawyer, which he cannot." },
      { id: "mal", label: "Feigning illness to escape the theft charge", why: "His illness is documented for years before the charge, and effort tests show no exaggeration." },
      { id: "idd", label: "Intellectual disability limiting understanding", why: "He worked and talked well when treated; his problem is active psychosis, not lifelong low ability." },
      { id: "sub", label: "Psychosis caused by drug use in jail", why: "His drug screen is negative and the illness began years before jail." },
    ],
    answer: "unfit",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Cannot say what a lawyer does or what a plea means", why: "The core test of fitness is understanding and instructing." },
      { id: "c2", doc: "old", ok: true, text: "Three years of psychosis, improved on medicine, stopped eight months ago", why: "A real, treatable illness that relapsed." },
      { id: "c3", doc: "effort", ok: true, text: "Effort tests normal, no exaggeration", why: "Argues against feigning." },
      { id: "c4", doc: "int", ok: true, text: "Believes the judge reads his mind through a chip", why: "Delusions that involve the court itself." },
      { id: "c5", doc: "lab", ok: true, text: "Drug screen negative", why: "Rules out a drug cause." },
      { id: "c6", doc: "police", ok: false, text: "Walked out slowly with the phone", why: "Describes the act, not his present ability to follow a trial." },
      { id: "c7", doc: "nurse", ok: false, text: "Eats if food is brought", why: "Background care detail only." },
      { id: "c8", doc: "fam", ok: false, text: "Works when he takes medicine", why: "Tells us about past response to treatment, not his fitness now." },
    ],
    chain: [
      { doc: "Interview", finding: "Cannot explain the charge, the lawyer's role or a plea", meaning: "Fails the test of fitness now." },
      { doc: "Old card and sister", finding: "Long-standing psychosis that relapsed off medicine", meaning: "A genuine, treatable cause." },
      { doc: "Effort checks", finding: "No exaggeration", meaning: "Not feigned." },
      { doc: "Plan", finding: "Treatment and review", meaning: "Fitness can return." },
    ],
    risk: "Untreated psychosis in jail carries risk of self-neglect, victimisation and self-harm. Fitness is about now: delay of treatment prolongs detention, which is unfair to an undertrial. Report clearly so the court can order treatment.",
    formulation: [
      "Predisposing: schizophrenia for three years.",
      "Precipitating: stopping medicine eight months ago.",
      "Perpetuating: no treatment since stopping medicine eight months ago.",
      "Protective: good response to medicine in the past, a supportive sister.",
      "Presenting: delusions and voices that take in the court itself.",
    ],
    plan: [
      "Report to the magistrate in plain words: unfit now because of active psychosis, with the evidence.",
      "Recommend treatment by the psychiatrist and review of fitness after improvement.",
      "Support the sister and plan aftercare to prevent another relapse.",
    ],
    errors: [
      "Treating 'knows he is in court' as fitness.",
      "Calling it feigning without effort testing.",
      "Giving an opinion on guilt, which is not the question.",
    ],
  },
  {
    id: "cf-62",
    title: "The claim after the crash",
    retired: true,
    patient: "Mr Vikram Chauhan, 41, insurance agent",
    setting: "Medico-legal clinic, civil hospital, Ahmedabad",
    topic: "forensic",
    level: 5,
    opening: [
      "Tribunal request: 'The claimant says a minor road accident a year ago left him unable to remember or work. Please assess.'",
      "His lawyer: 'He cannot even recall his children's names.'",
    ],
    moves: 5,
    docs: [
      { id: "effort", kind: "scale", title: "Effort and symptom validity checks", from: "Clinical psychologist", key: true, lines: [
        "Scores well below chance on two forced-choice tests: he picked wrong answers more often than guessing would.",
        "Endorses many rare and implausible symptoms.",
      ] },
      { id: "work", kind: "work", title: "Agency records", from: "Insurance company branch", key: true, lines: [
        "Sold eleven policies in the past six months, with handwritten forms and correct client details.",
      ] },
      { id: "scan", kind: "lab", title: "Head scan and crash file", from: "Emergency department", lines: [
        "Accident: minor collision, no loss of consciousness, discharged same day.",
        "CT head and MRI normal.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", lines: [
        "Says he cannot remember his children's names or his address.",
        "Later in the session, chats about a cricket match last week in detail.",
        "No nightmares, flashbacks or avoidance of roads; drove himself to the clinic.",
      ] },
      { id: "wife", kind: "family", title: "Call with his wife", from: "Social worker", lines: [
        "'He is fine at home. He handles the bank and the children's fees.'",
      ] },
      { id: "money", kind: "old-notes", title: "Claim papers", from: "Tribunal file", lines: [
        "Claim of 40 lakh rupees for permanent loss of earning.",
      ] },
      { id: "gp", kind: "opd", title: "Family doctor notes", from: "General practitioner", lines: [
        "Back strain after the accident, settled in three weeks. No mental health complaints until the claim was filed.",
      ] },
    ],
    options: [
      { id: "mal", label: "Feigned memory loss for an external gain", why: "Right. He scores below chance on effort tests, which means he chose wrong answers on purpose, his memory loss is inconsistent with his chat and his work records, the injury was minor with normal scans, and symptoms began with a large claim. This pattern supports malingering. Report findings neutrally and avoid calling him a liar." },
      { id: "ncd", label: "Brain injury with lasting memory decline", why: "No loss of consciousness, normal scans and a full working life argue against lasting brain injury." },
      { id: "ptsd", label: "Stress reaction to the road accident", why: "No intrusions, avoidance or arousal; he drove himself to the clinic." },
      { id: "fnd", label: "Unintended memory loss under stress", why: "Below-chance scores and selective loss tied to the claim point to deliberate production, not unintended symptoms." },
      { id: "dep", label: "Low mood with poor concentration", why: "He reports no low mood and functions well at home and work." },
    ],
    answer: "mal",
    claims: [
      { id: "c1", doc: "effort", ok: true, text: "Scores below chance on forced-choice tests", why: "Strong evidence of deliberately poor performance." },
      { id: "c2", doc: "work", ok: true, text: "Sold eleven policies with correct details", why: "Real-world memory inconsistent with his claim." },
      { id: "c3", doc: "scan", ok: true, text: "Minor collision, normal scans, no loss of consciousness", why: "Injury too slight for lasting decline." },
      { id: "c4", doc: "gp", ok: true, text: "No complaints until the claim was filed", why: "Symptoms tied in time to external gain." },
      { id: "c5", doc: "wife", ok: true, text: "Manages bank and fees at home", why: "Daily function intact." },
      { id: "c6", doc: "money", ok: false, text: "Claim is for 40 lakh rupees", why: "The size of a claim alone proves nothing." },
      { id: "c7", doc: "gp", ok: false, text: "Back strain settled in three weeks", why: "Not about the memory question." },
      { id: "c8", doc: "int", ok: false, text: "Talks about a cricket match", why: "On its own a weak sign; the effort and work evidence carry the case." },
    ],
    chain: [
      { doc: "Accident file", finding: "Minor injury, normal scans", meaning: "No cause for lasting decline." },
      { doc: "Effort checks", finding: "Below-chance scores", meaning: "Deliberate poor performance." },
      { doc: "Work and wife", finding: "Works and manages money", meaning: "Claimed loss is not seen in life." },
      { doc: "Family doctor", finding: "Onset with the claim", meaning: "External gain in the picture." },
    ],
    risk: "Mislabelling feigning as brain injury rewards deception; mislabelling genuine illness as feigning harms a patient. Base the report on objective effort data and records, stay neutral and do not accuse.",
    formulation: [
      "Predisposing: none known for a brain or memory disorder.",
      "Precipitating: a minor accident followed by a large compensation claim.",
      "Perpetuating: the pending claim.",
      "Protective: intact work and family life.",
      "Presenting: claimed severe memory loss inconsistent with records and testing.",
    ],
    plan: [
      "Write a neutral report: test results, records and their inconsistency with the claim.",
      "State the limits: the report describes performance and consistency, not character.",
      "Offer help for any genuine distress he reports.",
    ],
    errors: [
      "Relying on interview impressions alone.",
      "Calling him a liar in the report instead of describing the data.",
      "Ignoring records outside the clinic.",
    ],
  },
  {
    id: "cf-63",
    title: "Seventeen and accused",
    patient: "Rahul, 17, school dropout",
    setting: "Juvenile Justice Board, observation home, Lucknow",
    topic: "forensic",
    level: 4,
    opening: [
      "Board's request: 'The child, 17, is accused in an assault charged as a heinous offence. Assess his mental and physical capacity, ability to understand consequences and circumstances of the alleged offence.'",
      "Probation officer: 'He says the older boys made him do it.'",
    ],
    moves: 5,
    docs: [
      { id: "school", kind: "school", title: "School records", from: "Government school, Class 6 to 8", key: true, lines: [
        "Failed Class 6 twice. Teacher: 'Cannot read a paragraph, very slow, easily led by others.'",
        "Left school at 13.",
      ] },
      { id: "iq", kind: "scale", title: "Psychological testing", from: "Clinical psychologist", key: true, lines: [
        "IQ 62 on a test in Hindi. Adaptive skills low in money, time and judging danger.",
        "Effort normal.",
      ] },
      { id: "mom", kind: "family", title: "Talk with his mother", from: "Probation officer", lines: [
        "'He walked late and talked late. He does whatever friends say. He cannot count change at the shop.'",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", lines: [
        "Says older boys gave him a stick and told him to hit; he did not think the man would be badly hurt.",
        "Cannot explain what 'bail' or 'hearing' mean after simple explanation.",
        "Shows remorse; cries when told the man is in hospital.",
      ] },
      { id: "police", kind: "police", title: "Police memo", from: "Investigating officer", lines: [
        "Three accused aged 19 to 22. The child was the youngest.",
      ] },
      { id: "med", kind: "lab", title: "Medical check", from: "Medical officer", lines: [
        "Healthy. No head injury history. No drug use.",
      ] },
      { id: "home", kind: "old-notes", title: "Social investigation report", from: "Probation officer", lines: [
        "Father drinks; family lives in one room. No previous complaints against the child.",
      ] },
    ],
    options: [
      { id: "idd", label: "Mild intellectual disability, easily led", why: "Right. Lifelong slow development, school failure, an IQ of 62 with low adaptive skills, and being easily led point to mild intellectual disability. For the Board, this bears directly on his capacity and understanding of consequences, which appear limited. Report this neutrally." },
      { id: "cd", label: "Conduct disorder with callous, cold traits", why: "He has no earlier record, shows remorse, and acted under the lead of older youths." },
      { id: "adhd", label: "ADHD with poor impulse control", why: "His history shows slow learning and poor understanding, not inattention and hyperactivity as the main problem." },
      { id: "mal", label: "Feigning low ability for the hearing", why: "Effort tests are normal and the school and mother describe the same picture from long before." },
      { id: "none", label: "No mental condition; full understanding", why: "Testing and records show clear limits in ability and judgement." },
    ],
    answer: "idd",
    claims: [
      { id: "c1", doc: "iq", ok: true, text: "IQ 62 with low adaptive skills", why: "Low ability and low adaptive skills, two of the three criteria." },
      { id: "c2", doc: "school", ok: true, text: "Failed Class 6 twice, easily led", why: "Long-standing limits, seen before the offence." },
      { id: "c3", doc: "mom", ok: true, text: "Late milestones; cannot count change", why: "Onset in the developmental period; practical skill limits." },
      { id: "c4", doc: "int", ok: true, text: "Cannot explain bail or hearing", why: "Limited understanding of the process." },
      { id: "c5", doc: "iq", ok: true, text: "Effort normal", why: "Results are valid." },
      { id: "c6", doc: "home", ok: false, text: "Father drinks", why: "Context, not evidence of his capacity." },
      { id: "c7", doc: "police", ok: false, text: "Co-accused are older", why: "Relevant to circumstances, but not to his diagnosis." },
      { id: "c8", doc: "med", ok: false, text: "No drug use", why: "Rules out one factor; does not point to the answer." },
    ],
    chain: [
      { doc: "Mother and school", finding: "Late milestones, school failure", meaning: "Developmental onset." },
      { doc: "Testing", finding: "IQ 62, low adaptive skills, valid effort", meaning: "Mild intellectual disability." },
      { doc: "Interview", finding: "Limited grasp of consequences and process", meaning: "Relevant to the Board's question." },
    ],
    risk: "He is easily led and may be exploited in the observation home or by co-accused. He may not understand bail conditions. A report that ignores his disability risks him being tried as an adult unfairly.",
    formulation: [
      "Predisposing: mild intellectual disability; poverty; father's drinking.",
      "Precipitating: following older youths' instructions.",
      "Perpetuating: dropout, few protective adults.",
      "Protective: remorse, a caring mother, no prior record.",
      "Presenting: assault charge with limited understanding.",
    ],
    plan: [
      "Neutral report to the Board on capacity and understanding of consequences, with test data.",
      "Recommend support during proceedings: simple explanations and a trusted adult present.",
      "Suggest rehabilitation: vocational training and disability certification.",
    ],
    errors: [
      "Writing a report to reach a result rather than describing findings.",
      "Ignoring adaptive functioning.",
      "Treating the assessment as therapy without telling him its purpose.",
    ],
  },
  {
    id: "cf-64",
    title: "She hit back",
    patient: "Mrs Nasreen Shaikh, 32, homemaker",
    setting: "Legal aid clinic, sessions court, Mumbai",
    topic: "forensic",
    level: 4,
    opening: [
      "Defence lawyer's letter: 'Our client injured her husband with a rolling pin during a fight. Please assess her mental state and history.'",
      "Mrs Shaikh: 'I thought he would kill me that night.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", key: true, lines: [
        "Eight years of beatings, threats with a knife and forced isolation from her family.",
        "Nightmares and flashbacks of being choked; jumps at the sound of a key in the door.",
        "Feels numb, blames herself, avoids talking about the marriage; sleeps three hours.",
      ] },
      { id: "hosp", kind: "old-notes", title: "Hospital records", from: "Municipal hospital casualty", key: true, lines: [
        "Five visits in four years: fractured wrist, burns, bruises 'from falling'.",
      ] },
      { id: "sis", kind: "family", title: "Call with her sister", from: "Social worker", lines: [
        "'He did not let her visit us. She was a cheerful girl before marriage.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Trauma checklist: high on all four symptom groups. Depression scale: moderate. Effort normal.",
      ] },
      { id: "police", kind: "police", title: "FIR copy", from: "Police station", lines: [
        "Husband's statement: wife attacked without reason. Neighbours heard shouting from both.",
      ] },
      { id: "lab", kind: "lab", title: "Medical check", from: "Medical officer", lines: [
        "Old healed fractures of the wrist and a rib. No intoxication.",
      ] },
      { id: "child", kind: "school", title: "School note on her son", from: "Class teacher", lines: [
        "'Her son, 7, is very quiet and draws pictures of people fighting.'",
      ] },
    ],
    options: [
      { id: "ptsd", label: "PTSD from years of abuse by her husband", why: "Right. She has intrusions, avoidance, negative thoughts and mood, and arousal for more than a month after repeated threats to her life, confirmed by hospital records of injuries. This is relevant to her state of mind and should be reported clearly; whether it is a defence is for the court." },
      { id: "bpd", label: "Borderline traits with anger outbursts", why: "Her sister describes a cheerful person before marriage; her anger was a single act in a moment of fear, not a lifelong pattern." },
      { id: "ied", label: "Repeated outbursts of impulsive rage", why: "There is one incident after years of being attacked, not recurrent outbursts." },
      { id: "mdd", label: "Depression alone, without other features", why: "She has low mood, but the full trauma picture explains more of her symptoms." },
      { id: "mal", label: "Exaggerated symptoms to escape a charge", why: "Hospital records from years before and normal effort tests argue against this." },
    ],
    answer: "ptsd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Flashbacks of being choked; startles at the key", why: "Intrusions and arousal." },
      { id: "c2", doc: "hosp", ok: true, text: "Five injury visits over four years", why: "Independent record of repeated violence." },
      { id: "c3", doc: "lab", ok: true, text: "Old healed fractures", why: "Physical evidence of past injury." },
      { id: "c4", doc: "scale", ok: true, text: "High on all four trauma groups; effort normal", why: "Full picture, validly reported." },
      { id: "c5", doc: "int", ok: true, text: "Numb, self-blaming, avoids talking of it", why: "Negative mood and avoidance." },
      { id: "c6", doc: "police", ok: false, text: "Neighbours heard shouting", why: "Does not show who was at risk." },
      { id: "c7", doc: "child", ok: false, text: "Son draws fights", why: "A concern for the child; not her diagnosis." },
      { id: "c8", doc: "sis", ok: false, text: "Not allowed to visit family", why: "Supports a controlling marriage, but not a symptom." },
    ],
    chain: [
      { doc: "Hospital and medical", finding: "Repeated injuries over years", meaning: "Trauma exposure confirmed." },
      { doc: "Interview and scales", finding: "All four symptom groups, valid effort", meaning: "PTSD." },
      { doc: "Interview", finding: "Feared for her life that night", meaning: "Relevant context for the court." },
    ],
    risk: "She and her son remain at risk if she returns home. Her sleep loss and self-blame raise suicide risk. The son needs a child protection review. Your report must be balanced: findings, not advocacy.",
    formulation: [
      "Predisposing: isolation from her family.",
      "Precipitating: years of escalating violence.",
      "Perpetuating: ongoing threat, no safe place, shame.",
      "Protective: a supportive sister, her love for her son.",
      "Presenting: PTSD and depression, and a charge of assault.",
    ],
    plan: [
      "A neutral report of findings for the court; the legal question is for the court.",
      "Safety planning with her and a referral for her son.",
      "Trauma-focused therapy and a link with a women's support service under the Protection of Women from Domestic Violence Act 2005.",
    ],
    errors: [
      "Writing an advocacy letter instead of a report.",
      "Labelling her anger a personality problem.",
      "Forgetting the child at home.",
    ],
  },
  {
    id: "cf-65",
    title: "The news anchor's letters",
    patient: "Mr Prakash Rao, 39, bank clerk",
    setting: "Forensic OPD, government mental hospital, Hyderabad",
    topic: "forensic",
    level: 3,
    opening: [
      "Police referral: 'Accused has sent 200 letters to a TV news anchor and waited outside her studio. Says she loves him. Please assess.'",
      "Mr Rao: 'She signals her love when she touches her earring on air.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Firmly believes for two years that the anchor loves him and sends coded messages through her gestures.",
        "No voices, no other odd beliefs; talks clearly about his work and family.",
        "Says the police case is her family 'keeping them apart'.",
      ] },
      { id: "work", kind: "work", title: "Bank manager's letter", from: "Branch manager", key: true, lines: [
        "'Accurate, punctual, no complaints in twelve years.'",
      ] },
      { id: "wife", kind: "family", title: "Call with his wife", from: "Social worker", lines: [
        "'Apart from this, he is normal at home. He pays the bills and helps our daughter with maths.'",
      ] },
      { id: "police", kind: "police", title: "Police memo", from: "Cyber cell", lines: [
        "Letters, gifts and 400 messages. No threats so far; waited at the studio gate twice.",
      ] },
      { id: "lab", kind: "lab", title: "Tests", from: "Laboratory", lines: [
        "Drug screen negative. Brain scan normal.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "No mood episode. Personality inventory: no long-standing pattern of instability.",
      ] },
      { id: "old", kind: "old-notes", title: "Earlier life", from: "Wife", lines: [
        "'He was shy, but never strange before two years ago.'",
      ] },
    ],
    options: [
      { id: "del", label: "Fixed belief that a stranger loves him", why: "Right. A fixed false belief of being loved by a person of higher status, held for two years against evidence, with otherwise normal functioning, no hallucinations, mood episodes or drug use, is delusional disorder, erotomanic type. Stalking can escalate, so the risk plan matters." },
      { id: "scz", label: "Schizophrenia with a love delusion", why: "He has no hallucinations, disorganisation or decline; work and home life are normal." },
      { id: "bpd", label: "Unstable attachment with rejection fears", why: "There is no lifelong pattern of unstable relationships or self-harm." },
      { id: "ocd", label: "Unwanted intrusive thoughts about her", why: "He does not resist the belief; he holds it as true." },
      { id: "bip", label: "Manic phase with grandiose romance", why: "No raised mood, reduced sleep or increased energy." },
    ],
    answer: "del",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Fixed belief for two years that she loves him", why: "The core delusion with duration." },
      { id: "c2", doc: "work", ok: true, text: "Twelve years of accurate work", why: "Function outside the delusion is kept." },
      { id: "c3", doc: "int", ok: true, text: "No voices or other odd beliefs", why: "Separates it from schizophrenia." },
      { id: "c4", doc: "scale", ok: true, text: "No mood episode", why: "Rules out mood disorder." },
      { id: "c5", doc: "lab", ok: true, text: "Drug screen and scan normal", why: "Rules out drug and brain causes." },
      { id: "c6", doc: "police", ok: false, text: "No threats so far", why: "Relevant to risk, not diagnosis." },
      { id: "c7", doc: "old", ok: false, text: "Was shy before", why: "Background only." },
      { id: "c8", doc: "wife", ok: false, text: "Helps his daughter with maths", why: "Supports function but is not the key evidence." },
    ],
    chain: [
      { doc: "Interview", finding: "A fixed belief of being loved, two years", meaning: "A delusion of the erotomanic type." },
      { doc: "Work and wife", finding: "Life otherwise normal", meaning: "Fits delusional disorder." },
      { doc: "Scales and lab", finding: "No mood episode, no drug or brain cause", meaning: "Other causes ruled out." },
    ],
    risk: "Erotomanic stalking can escalate to violence towards the person or those seen as blocking the relationship, including her family. The anchor's safety needs a plan with police. He may also harm himself when confronted.",
    formulation: [
      "Predisposing: shyness, limited social life.",
      "Precipitating: unclear; belief began two years ago.",
      "Perpetuating: daily TV contact feeds the belief.",
      "Protective: stable job, supportive wife, no violence yet.",
      "Presenting: stalking driven by a delusion.",
    ],
    plan: [
      "Report findings and risk to the referring police officer within the limits of consent and law.",
      "Recommend treatment by the psychiatrist; build trust without arguing about the belief.",
      "Advise the family on warning signs and the need for no contact with the anchor.",
    ],
    errors: [
      "Calling it romantic persistence and missing the delusion.",
      "Arguing with the belief.",
      "Ignoring risk to the anchor's family.",
    ],
  },
  // ── Personality ─────────────────────────────────────────────────────────
  {
    id: "cf-66",
    title: "The charming patient in Bed 4",
    patient: "Mr Rocky Singh, 29, unemployed",
    setting: "De-addiction ward, medical college, Amritsar",
    topic: "personality",
    level: 4,
    opening: [
      "Ward doctor: 'Admitted for heroin detox. Staff report he borrowed money from three patients and lied to nurses. Please assess.'",
      "Mr Singh: 'Everyone here is a fool. I just took what they offered.'",
    ],
    moves: 5,
    docs: [
      { id: "old", kind: "old-notes", title: "Juvenile records", from: "Juvenile Justice Board, 2010", key: true, lines: [
        "At 13: theft from shops, set fire to a neighbour's haystack, ran away from home twice.",
        "At 14: beat a younger boy badly.",
      ] },
      { id: "fam", kind: "family", title: "Talk with his mother", from: "Social worker", key: true, lines: [
        "'Even before drugs he lied, stole from us and hurt animals. Never sorry.'",
        "'He has two cases of cheating from when he was 20 and clean.'",
      ] },
      { id: "nurse", kind: "nurse", title: "Ward notes", from: "Staff nurse", lines: [
        "Took 3000 rupees from patients with false stories. Threatened a ward boy.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", lines: [
        "Fluent, confident, blames victims. Shows no remorse.",
        "No raised mood, no psychosis.",
      ] },
      { id: "lab", kind: "lab", title: "Tests", from: "Laboratory", lines: [
        "Urine positive for opioids on admission. HIV and hepatitis C negative.",
      ] },
      { id: "work", kind: "work", title: "Employer letter", from: "Garage owner", lines: [
        "'Worked three months, took cash from the box, left.'",
      ] },
      { id: "scale", kind: "scale", title: "Ratings", from: "Clinical psychologist", lines: [
        "Psychopathy checklist screen: high on callous and lack of remorse items.",
      ] },
    ],
    options: [
      { id: "aspd", label: "Antisocial pattern since childhood", why: "Right. He is over 18 with a pervasive pattern of deceit, theft, aggression, irresponsibility and lack of remorse, and clear conduct problems before 15. Crucially, his mother says the lying and cruelty came before drugs and continued when he was clean, so it is not explained by opioid use alone." },
      { id: "oud", label: "Opioid dependence explaining his acts", why: "His acts began years before drug use and continued when he was clean; the use disorder is real but does not explain them." },
      { id: "npd", label: "Grandiosity with a need for admiration", why: "His focus is exploitation for gain and aggression, with a history of conduct disorder; admiration is not the driver." },
      { id: "bip", label: "Bipolar illness with risky behaviour", why: "No episodes of raised mood; the pattern is constant." },
      { id: "bpd", label: "Unstable emotions and fear of rejection", why: "He shows no fear of abandonment, self-harm or emptiness." },
    ],
    answer: "aspd",
    claims: [
      { id: "c1", doc: "old", ok: true, text: "Theft, fire-setting and running away at 13", why: "Conduct disorder before 15." },
      { id: "c2", doc: "fam", ok: true, text: "Lied and hurt animals even before drugs", why: "The pattern is independent of substance use." },
      { id: "c3", doc: "fam", ok: true, text: "Cheating cases when clean", why: "Antisocial acts outside drug use." },
      { id: "c4", doc: "int", ok: true, text: "Blames victims, no remorse", why: "Lack of remorse is a core feature." },
      { id: "c5", doc: "nurse", ok: true, text: "Took money with false stories", why: "Deceit and exploitation now." },
      { id: "c6", doc: "lab", ok: false, text: "Hepatitis C negative", why: "Health detail, not diagnostic." },
      { id: "c7", doc: "lab", ok: false, text: "Urine positive for opioids", why: "Shows use, not the personality pattern." },
      { id: "c8", doc: "work", ok: false, text: "Worked three months at a garage", why: "Context; the theft from the box matters more." },
    ],
    chain: [
      { doc: "Juvenile records", finding: "Conduct problems before 15", meaning: "A required part of the diagnosis." },
      { doc: "Mother", finding: "Pattern before and apart from drugs", meaning: "Not explained by substance use." },
      { doc: "Ward and interview", finding: "Deceit, threats, no remorse", meaning: "The pattern continues in adulthood." },
    ],
    risk: "Risk to other patients and staff from exploitation and threats; set clear ward rules. High risk of overdose after detox with lost tolerance. Also risk of self-harm when confronted.",
    formulation: [
      "Predisposing: early conduct problems, harsh home, peer group.",
      "Precipitating: opioid use adding to the need for money.",
      "Perpetuating: drug use, no stable work, few consequences.",
      "Protective: a mother still in contact.",
      "Presenting: exploitation on the ward during detox.",
    ],
    plan: [
      "Consistent ward limits, with the team agreed on one approach.",
      "Refer to the psychiatrist for opioid treatment, including agonist medicine and naloxone.",
      "Offer structured group programmes; set realistic goals.",
    ],
    errors: [
      "Blaming everything on drugs.",
      "Diagnosing it without evidence of conduct problems before 15.",
      "Splitting the team by individual staff responses.",
    ],
  },
  {
    id: "cf-67",
    title: "The job he keeps refusing",
    patient: "Neeraj Gupta, 28, data entry operator",
    setting: "Psychology OPD, district hospital, Agra",
    topic: "personality",
    level: 3,
    opening: [
      "Referral from his manager: 'Neeraj has refused promotion twice. He is capable but avoids meetings.'",
      "Neeraj: 'They will see I am not good enough. Better to stay where I am.'",
    ],
    moves: 4,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Wants friends and a partner but avoids people unless sure they like him.",
        "Feels inferior and socially inept in every setting, not only when speaking or performing.",
        "Holds back even with his cousins for fear of being mocked.",
      ] },
      { id: "mom", kind: "family", title: "Talk with his mother", from: "Ward counsellor", key: true, lines: [
        "'Since school he was like this. He talked normally as a baby and played with his cousins, but always feared they would laugh.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Social anxiety scale: high. Depression scale: mild.",
      ] },
      { id: "work", kind: "work", title: "Appraisal", from: "Manager", lines: [
        "'Excellent accuracy. Says no to every training trip.'",
      ] },
      { id: "dev", kind: "old-notes", title: "Child health card", from: "Anganwadi", lines: [
        "Milestones normal. No speech delay.",
      ] },
      { id: "lab", kind: "lab", title: "Thyroid", from: "Laboratory", lines: [
        "Normal.",
      ] },
      { id: "fr", kind: "family", title: "Call with his only friend", from: "Ward counsellor", lines: [
        "'He is funny once he trusts you. That takes years.'",
      ] },
    ],
    options: [
      { id: "avpd", label: "Lifelong avoidance from inadequacy", why: "Right. A pervasive pattern since school of avoiding work and relationships for fear of criticism and rejection, feeling inadequate and inferior, while wanting closeness, fits avoidant personality disorder. Social anxiety disorder often co-occurs; the broader, lifelong sense of inadequacy is the key." },
      { id: "sad", label: "Fear limited to performing in public", why: "His fear covers all settings and his whole view of himself, not only performance." },
      { id: "schd", label: "Detachment with no wish for closeness", why: "He wants friends and a partner; fear holds him back." },
      { id: "asd", label: "Autism with lifelong communication limits", why: "Normal milestones and play; he is funny once he trusts someone." },
      { id: "mdd", label: "Depression causing social withdrawal", why: "His mood is only mildly low and the pattern goes back to childhood." },
    ],
    answer: "avpd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Wants closeness but avoids it unless sure he is liked", why: "Core avoidant feature." },
      { id: "c2", doc: "int", ok: true, text: "Feels inferior in every setting", why: "Pervasive inadequacy." },
      { id: "c3", doc: "mom", ok: true, text: "Like this since school", why: "Enduring pattern." },
      { id: "c4", doc: "work", ok: true, text: "Refuses training trips despite good work", why: "Avoids work activities with contact." },
      { id: "c5", doc: "dev", ok: true, text: "Normal milestones", why: "Normal early development argues against autism." },
      { id: "c6", doc: "lab", ok: false, text: "Normal thyroid", why: "A routine check that rules out little here." },
      { id: "c7", doc: "scale", ok: false, text: "Mild depression score", why: "Present but not the main picture." },
      { id: "c8", doc: "fr", ok: false, text: "Has one friend", why: "Fits, but does not decide the diagnosis." },
    ],
    chain: [
      { doc: "Interview", finding: "Wants closeness, fears rejection, feels inferior", meaning: "Avoidant pattern." },
      { doc: "Mother and card", finding: "Since school; normal development", meaning: "Enduring, not autism." },
      { doc: "Work", finding: "Refuses roles with contact", meaning: "Functional cost." },
    ],
    risk: "Low risk now. Loneliness and missed chances can lead to depression later; check mood and suicidal thoughts at follow-up.",
    formulation: [
      "Predisposing: shy temperament, teasing at school.",
      "Precipitating: promotion offers.",
      "Perpetuating: avoidance prevents disconfirming his fears.",
      "Protective: one trusted friend, good work skills.",
      "Presenting: refusing promotion.",
    ],
    plan: [
      "CBT with graded exposure and work on core beliefs of inadequacy.",
      "Social skills practice and small steps at work, agreed with him.",
      "Review mood; involve the psychiatrist if depression deepens.",
    ],
    errors: [
      "Calling it shyness and stopping there.",
      "Missing the wish for closeness that rules out schizoid patterns.",
    ],
  },
  {
    id: "cf-68",
    title: "Late with every audit",
    patient: "CA Meenakshi Iyer, 37, chartered accountant",
    setting: "Private psychology clinic, Chennai",
    topic: "personality",
    level: 3,
    opening: [
      "Self-referred after her firm warned her about missed deadlines.",
      "Meenakshi: 'I cannot submit anything until it is perfect. Others are careless.'",
    ],
    moves: 4,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", key: true, lines: [
        "Rechecks reports for days; will not delegate because juniors 'do it wrong'.",
        "Insists on strict rules at home; very tight with money; works weekends.",
        "Feels her standards are right; no unwanted intrusive thoughts and no rituals she resists.",
      ] },
      { id: "hus", kind: "family", title: "Talk with her husband", from: "Social worker", key: true, lines: [
        "'Since I have known her, fifteen years. Holidays are planned to the minute. She will not throw out old files.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Obsessions and compulsions scale: low. Perfectionism scale: very high.",
      ] },
      { id: "work", kind: "work", title: "Warning letter", from: "Partner, CA firm", lines: [
        "'Excellent quality, chronic delays, conflicts with team.'",
      ] },
      { id: "home", kind: "nurse", title: "Home visit", from: "Social worker", lines: [
        "Tidy home; a cupboard of old files, organised. Rooms fully usable.",
      ] },
      { id: "mood", kind: "scale", title: "Stress questionnaire", from: "Clinical psychologist", lines: [
        "Mild stress, no depression.",
      ] },
      { id: "lab", kind: "lab", title: "Routine tests", from: "Laboratory", lines: [
        "Normal.",
      ] },
    ],
    options: [
      { id: "ocpd", label: "Perfectionism and control she feels are right", why: "Right. A lifelong pattern of perfectionism that delays work, rigid rules, inability to delegate, overwork, miserliness and keeping old things, all felt as right by her, fits obsessive-compulsive personality disorder. Low scores on the obsessions scale and no resisted rituals separate it from OCD." },
      { id: "ocd", label: "Unwanted obsessions with repeated checking rituals", why: "She has no unwanted thoughts and does not resist; her checking serves her standards." },
      { id: "hd", label: "Saving things until rooms are unusable", why: "Her files are organised and rooms are usable." },
      { id: "gad", label: "Worry about many things most days", why: "She is not a worrier; she is rigid and controlling." },
      { id: "adhd", label: "Inattention causing missed deadlines", why: "Her delays come from perfectionism, not distraction." },
    ],
    answer: "ocpd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Cannot submit until perfect; will not delegate", why: "Perfectionism that blocks work and refusal to delegate." },
      { id: "c2", doc: "int", ok: true, text: "Feels her standards are right", why: "Ego-syntonic, unlike OCD." },
      { id: "c3", doc: "hus", ok: true, text: "Fifteen years of rigid plans", why: "Enduring pattern." },
      { id: "c4", doc: "scale", ok: true, text: "Low obsessions scale, high perfectionism", why: "Separates from OCD." },
      { id: "c5", doc: "home", ok: true, text: "Rooms fully usable", why: "Against hoarding disorder." },
      { id: "c6", doc: "lab", ok: false, text: "Routine tests normal", why: "Not relevant to a personality pattern." },
      { id: "c7", doc: "mood", ok: false, text: "Mild stress", why: "Expected; not diagnostic." },
      { id: "c8", doc: "work", ok: false, text: "Excellent quality", why: "True but not the key evidence." },
    ],
    chain: [
      { doc: "Interview", finding: "Perfectionism, control, no resisted rituals", meaning: "Personality pattern, not OCD." },
      { doc: "Husband", finding: "Fifteen years", meaning: "Enduring." },
      { doc: "Scales and home", finding: "Low obsession score; usable rooms", meaning: "Not OCD or hoarding." },
    ],
    risk: "Low. Watch for burnout and depression if job loss follows; marital strain is likely.",
    formulation: [
      "Predisposing: strict upbringing, high standards rewarded at school.",
      "Precipitating: firm's warning about missed deadlines.",
      "Perpetuating: belief that mistakes are unacceptable.",
      "Protective: insight into cost, motivated to keep job.",
      "Presenting: missed deadlines and team conflict.",
    ],
    plan: [
      "CBT for perfectionism: 'good enough' experiments with deadlines.",
      "Delegation practice with a set review time.",
      "Couple session about flexibility at home.",
    ],
    errors: [
      "Diagnosing OCD from the word 'checking'.",
      "Treating the traits as a strength to leave alone.",
    ],
  },
  {
    id: "cf-69",
    title: "The colonel's neighbours",
    patient: "Col. (Retd) Harbans Gill, 66",
    setting: "Psychiatry OPD, military hospital, Jalandhar",
    topic: "personality",
    level: 4,
    opening: [
      "Referral from his son: 'Papa has filed six complaints against neighbours this year. Please check if this is something new.'",
      "Colonel Gill: 'People take advantage if you do not watch them. Always have.'",
    ],
    moves: 5,
    docs: [
      { id: "son", kind: "family", title: "Talk with his son", from: "Social worker", key: true, lines: [
        "'He has always been like this. In the army he suspected juniors, and fought with my mother's family for years over small remarks.'",
        "'Nothing has changed with age. He still does his own banking without a mistake.'",
      ] },
      { id: "cog", kind: "scale", title: "Thinking skills test", from: "Clinical psychologist", key: true, lines: [
        "Thinking skills test 29 of 30. Normal recall and planning.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", lines: [
        "Suspicious, guarded; reads insults into the doctor's notes.",
        "Suspicions change with events; no single fixed belief held against all evidence. No voices.",
      ] },
      { id: "old", kind: "old-notes", title: "Service records", from: "Army medical file", lines: [
        "Annual reports: 'competent, distrustful, difficult with peers.' No psychiatric illness recorded.",
      ] },
      { id: "lab", kind: "lab", title: "Brain scan and bloods", from: "Laboratory", lines: [
        "Age-appropriate changes. B12, thyroid normal.",
      ] },
      { id: "police", kind: "police", title: "Complaint copies", from: "Police station", lines: [
        "Parking, noise and a tree branch. No threats.",
      ] },
      { id: "hear", kind: "lab", title: "Ear check", from: "ENT", lines: [
        "Normal for age.",
      ] },
    ],
    options: [
      { id: "ppd", label: "Lifelong distrust without a fixed belief", why: "Right. Distrust, reading hidden insults, bearing grudges and suspecting exploitation since early adult life, with no single fixed delusion, no voices, normal cognition and normal hearing, fit paranoid personality disorder. The key is that nothing is new." },
      { id: "dd", label: "A new fixed false belief arising in later life", why: "His suspicions shift with events and go back decades; there is no new fixed delusion." },
      { id: "ncd", label: "Early dementia making him suspicious", why: "His thinking skills test is 29 of 30 and he manages his own banking." },
      { id: "scz", label: "Late-onset schizophrenia with voices", why: "No hallucinations, disorganisation or decline." },
      { id: "hl", label: "Suspicion arising from failing hearing", why: "His hearing is normal for age, so a sensory cause is unlikely." },
    ],
    answer: "ppd",
    claims: [
      { id: "c1", doc: "son", ok: true, text: "Always like this, even in service", why: "Enduring from early adulthood." },
      { id: "c2", doc: "old", ok: true, text: "Service reports: distrustful, difficult", why: "Independent record over decades." },
      { id: "c3", doc: "cog", ok: true, text: "Thinking skills 29 of 30", why: "Against dementia." },
      { id: "c4", doc: "int", ok: true, text: "No fixed belief, no voices", why: "Against psychosis." },
      { id: "c5", doc: "hear", ok: true, text: "Normal hearing", why: "Rules out a sensory cause." },
      { id: "c6", doc: "police", ok: false, text: "Complaint about a tree branch", why: "Petty but not diagnostic." },
      { id: "c7", doc: "lab", ok: false, text: "Age-appropriate scan changes", why: "Expected at his age and not a cause." },
      { id: "c8", doc: "son", ok: false, text: "Fights with in-laws", why: "Part of the picture but less specific." },
    ],
    chain: [
      { doc: "Son and service file", finding: "Distrust for decades", meaning: "A lifelong pattern." },
      { doc: "Interview", finding: "Shifting suspicions, no voices", meaning: "Not a delusion." },
      { doc: "Tests", finding: "Normal cognition and hearing", meaning: "No new cause." },
    ],
    risk: "Low risk of violence; no threats. Conflict with neighbours can escalate; legal disputes cost money and health. Watch for any new decline in future.",
    formulation: [
      "Predisposing: suspicious temperament.",
      "Precipitating: retirement, more time at home with neighbours.",
      "Perpetuating: reading each event as a slight.",
      "Protective: good cognition, a son who stays involved.",
      "Presenting: repeated complaints.",
    ],
    plan: [
      "Explain to the son that this is long-standing, not dementia.",
      "Offer supportive, practical sessions focused on problems he names.",
      "Review in a year with a thinking skills test.",
    ],
    errors: [
      "Labelling late-life suspicion as dementia without testing.",
      "Calling it a delusion when it shifts with events.",
    ],
  },
  {
    id: "cf-70",
    title: "The founder who cannot hear no",
    patient: "Mr Kunal Bajaj, 35, startup founder",
    setting: "Executive counselling, private clinic, Bengaluru",
    topic: "personality",
    level: 4,
    opening: [
      "Referral from his co-founder: 'Kunal fired three senior staff this month for disagreeing. Investors are worried.'",
      "Kunal: 'I am the vision of this company. People should be grateful to work with me.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", key: true, lines: [
        "Talks of being destined for greatness, compares himself to famous founders.",
        "Expects special treatment, takes credit for others' ideas, shows little concern for staff he fired.",
        "Rages, then sulks for days, when criticised.",
      ] },
      { id: "wife", kind: "family", title: "Talk with his wife", from: "Social worker", key: true, lines: [
        "'He has been like this since college. His sleep is normal, seven hours. No spells of being extra energetic or spending wildly.'",
      ] },
      { id: "staff", kind: "work", title: "Exit interviews", from: "HR", lines: [
        "'He belittles us in meetings.' 'He needs constant praise.'",
      ] },
      { id: "scale", kind: "scale", title: "Episode history", from: "Clinical psychologist", lines: [
        "No hypomanic or depressive episodes on careful history.",
      ] },
      { id: "lab", kind: "lab", title: "Drug screen", from: "Laboratory", lines: [
        "Negative.",
      ] },
      { id: "fin", kind: "old-notes", title: "Board minutes", from: "Company secretary", lines: [
        "Funding round delayed; spending within budget.",
      ] },
      { id: "fr", kind: "family", title: "Call with a college friend", from: "Social worker", lines: [
        "'In hostel he would only sit with toppers.'",
      ] },
    ],
    options: [
      { id: "npd", label: "Lasting grandiosity and need for admiration", why: "Right. Grandiosity, entitlement, exploitation, lack of empathy and rage at criticism since college, with normal sleep, no episodes and no drugs, fit narcissistic personality disorder. Grandiosity in hypomania would be episodic with sleep and energy change." },
      { id: "bp2", label: "Hypomanic spells driving all of his decisions", why: "His wife reports normal sleep and no spells of extra energy or spending." },
      { id: "aspd", label: "Rule-breaking with deceit for gain", why: "No law-breaking or conduct problems; his need is for admiration." },
      { id: "hpd", label: "Seeking any attention with shallow emotion", why: "He seeks admiration for superiority, not simply attention." },
      { id: "sub", label: "Stimulant use fuelling overconfidence", why: "The drug screen is negative and his manner predates any chance of drug use." },
    ],
    answer: "npd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Destined for greatness; takes credit", why: "Grandiosity and exploitation." },
      { id: "c2", doc: "wife", ok: true, text: "Since college; sleep normal; no spells", why: "Enduring and not episodic." },
      { id: "c3", doc: "int", ok: true, text: "Little concern for fired staff", why: "Lack of empathy." },
      { id: "c4", doc: "scale", ok: true, text: "No mood episodes", why: "Against bipolar disorder." },
      { id: "c5", doc: "staff", ok: true, text: "Needs constant praise", why: "Need for admiration." },
      { id: "c6", doc: "fin", ok: false, text: "Spending within budget", why: "Company background, not about him." },
      { id: "c7", doc: "lab", ok: false, text: "Drug screen negative", why: "Rules out one cause; does not point to the answer." },
      { id: "c8", doc: "fr", ok: false, text: "Sat only with toppers", why: "Anecdote, weak alone." },
    ],
    chain: [
      { doc: "Interview and staff", finding: "Grandiosity, entitlement, no empathy", meaning: "Narcissistic features." },
      { doc: "Wife", finding: "Since college, no episodes", meaning: "Personality, not mood." },
      { doc: "Mood scale and drug screen", finding: "Negative", meaning: "Other causes excluded." },
    ],
    risk: "Risk to staff wellbeing and the company. Narcissistic injury after business failure can bring depression and suicidal crisis; watch for it.",
    formulation: [
      "Predisposing: early praise tied to achievement, fragile self-worth.",
      "Precipitating: investor pressure and disagreement.",
      "Perpetuating: surrounding himself with people who agree.",
      "Protective: wife who stays honest with him, co-founder's support.",
      "Presenting: firing staff who disagree.",
    ],
    plan: [
      "Engage through his goals (company success), not labels.",
      "Longer-term therapy if he is willing (schema-based or psychodynamic).",
      "Advise the co-founder on governance; screen for mood if a setback comes.",
    ],
    errors: [
      "Calling confidence hypomania without sleep or energy change.",
      "Confronting him with the label early.",
    ],
  },
  // ── Grief ───────────────────────────────────────────────────────────────
  {
    id: "cf-71",
    title: "Three months after the funeral",
    patient: "Mrs Saroj Sharma, 61, retired teacher",
    setting: "Psychology OPD, district hospital, Dehradun",
    topic: "grief",
    level: 2,
    opening: [
      "Her son's request: 'Mummy cries every day since Papa died three months ago. Should she take tablets?'",
      "Mrs Sharma: 'I miss him. But I am managing.'",
    ],
    moves: 4,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Sadness comes in waves when she sees his chair or hears his favourite bhajan.",
        "Between waves she enjoys her grandchildren and the temple group.",
        "Self-esteem intact: 'I was a good wife.' No guilt beyond 'I wish I had called the doctor earlier'.",
        "No wish to die apart from 'I will meet him when my time comes'.",
      ] },
      { id: "son", kind: "family", title: "Talk with her son", from: "Social worker", key: true, lines: [
        "'She cooks, goes to the market, attends the thirteenth-day and monthly rituals. Some days are hard.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Depression scale: mild. Grief scale: expected range for three months.",
      ] },
      { id: "sleep", kind: "nurse", title: "Health check", from: "Community nurse", lines: [
        "Sleep a little broken; appetite fair; weight stable.",
      ] },
      { id: "old", kind: "old-notes", title: "Past history", from: "Family doctor", lines: [
        "No past mental illness.",
      ] },
      { id: "lab", kind: "lab", title: "Bloods", from: "Laboratory", lines: [
        "Thyroid and blood count normal.",
      ] },
      { id: "nb", kind: "family", title: "Call with a neighbour", from: "Social worker", lines: [
        "'She talks about him with a smile and a tear.'",
      ] },
    ],
    options: [
      { id: "grief", label: "Normal grief; support, no diagnosis", why: "Right. Three months after a death, sadness in waves tied to reminders, kept self-esteem, enjoyment between waves, functioning and taking part in rituals are normal grief. No medicine is needed; offer support and a follow-up." },
      { id: "mdd", label: "Major depression needing medicine now", why: "She enjoys her grandchildren, keeps her self-esteem and functions; she does not meet criteria." },
      { id: "pgd", label: "Grief disorder needing therapy now", why: "It has been only three months, and her grief is easing within cultural norms." },
      { id: "adj", label: "Adjustment disorder after the loss", why: "Her reaction is in proportion to the loss and is not impairing." },
      { id: "ptsd", label: "Stress disorder from his sudden death", why: "She has no intrusions, avoidance or arousal after the death." },
    ],
    answer: "grief",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Sadness in waves with reminders", why: "Typical of grief, not depression." },
      { id: "c2", doc: "int", ok: true, text: "Enjoys grandchildren between waves", why: "Pleasure is kept, unlike in depression." },
      { id: "c3", doc: "int", ok: true, text: "Self-esteem intact", why: "Separates grief from depression." },
      { id: "c4", doc: "son", ok: true, text: "Cooks, shops, attends rituals", why: "Functioning kept." },
      { id: "c5", doc: "scale", ok: true, text: "Grief scale in expected range", why: "Supports normal grief." },
      { id: "c6", doc: "lab", ok: false, text: "Normal thyroid", why: "A routine check that rules out little here." },
      { id: "c7", doc: "sleep", ok: false, text: "Sleep a little broken", why: "Common in grief, not diagnostic." },
      { id: "c8", doc: "old", ok: false, text: "No past illness", why: "Background only." },
    ],
    chain: [
      { doc: "Interview", finding: "Waves of sadness, pleasure and self-esteem kept", meaning: "Grief, not depression." },
      { doc: "Son", finding: "Functioning and rituals", meaning: "Within cultural norms." },
      { doc: "Scales", finding: "Expected range", meaning: "No disorder." },
    ],
    risk: "Low. Older bereaved spouses have higher risk of depression and suicide in the first year; arrange follow-up and tell the son what to watch for.",
    formulation: [
      "Predisposing: a long, close marriage.",
      "Precipitating: husband's sudden death.",
      "Perpetuating: none significant.",
      "Protective: family, temple group, rituals, good health.",
      "Presenting: tearfulness worrying her son.",
    ],
    plan: [
      "Reassure and explain normal grief to her and her son.",
      "Encourage rituals and social contact; no medicine.",
      "Review at three months, or sooner if warning signs appear.",
    ],
    errors: [
      "Medicalising normal grief.",
      "Missing the chance to teach the family the warning signs.",
    ],
  },
  {
    id: "cf-72",
    title: "Her son's school bag",
    patient: "Mrs Fathima Beevi, 40, tailor",
    setting: "Psychology OPD, medical college, Kozhikode",
    topic: "grief",
    level: 3,
    opening: [
      "Referral from her physician: 'Eighteen months after her son drowned, she is not improving. Depression?'",
      "Mrs Beevi: 'Part of me died with him. I cannot believe he is gone.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", key: true, lines: [
        "Yearns for him every day; keeps his school bag packed by the door.",
        "Feels disbelief, intense pain, that life has no meaning, and avoids the river path.",
        "Has not returned to tailoring; feels part of her identity is gone.",
        "Low mood centres on him; she still laughs with her daughter at times.",
      ] },
      { id: "fam", kind: "family", title: "Talk with her husband", from: "Social worker", key: true, lines: [
        "'It has not eased. Our relatives say it is longer than is usual in our community. She is not the same person.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Grief scale: very high. Depression scale: moderate.",
      ] },
      { id: "old", kind: "old-notes", title: "Past history", from: "Family doctor", lines: [
        "No mental illness before the death.",
      ] },
      { id: "night", kind: "interview", title: "Night experiences", from: "Clinical psychologist", lines: [
        "Sometimes hears him call 'Umma' as she falls asleep; knows it is not real.",
        "No flashbacks of the drowning; she was not present.",
      ] },
      { id: "lab", kind: "lab", title: "Bloods", from: "Laboratory", lines: [
        "Normal.",
      ] },
      { id: "dau", kind: "school", title: "Teacher's note on her daughter", from: "Class teacher", lines: [
        "'Her daughter is quiet and anxious at school.'",
      ] },
    ],
    options: [
      { id: "pgd", label: "Grief disorder lasting past a year", why: "Right. More than twelve months after the death, she has daily yearning plus identity disruption, disbelief, avoidance, intense pain, meaninglessness and not returning to work, beyond community norms and impairing. That is prolonged grief disorder. Grief-focused therapy helps." },
      { id: "mdd", label: "Depression with low mood in all areas", why: "Her low mood centres on her son and she still laughs with her daughter; prolonged grief fits better, though depression can co-occur." },
      { id: "ptsd", label: "Stress disorder from the drowning", why: "She did not witness it and has no flashbacks." },
      { id: "nor", label: "Normal grief for a child's death", why: "It has not eased in eighteen months, is beyond community norms and is disabling." },
      { id: "psy", label: "Psychosis with voices of her son", why: "Hearing him as she falls asleep, with insight, is common in grief and not psychosis." },
    ],
    answer: "pgd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Daily yearning; keeps his bag packed", why: "Yearning is the core symptom of the disorder." },
      { id: "c2", doc: "int", ok: true, text: "Identity loss, disbelief, meaninglessness", why: "Accessory symptoms." },
      { id: "c3", doc: "fam", ok: true, text: "Beyond community norms; not easing", why: "Cultural context and course." },
      { id: "c4", doc: "scale", ok: true, text: "Grief scale very high", why: "Supports severity." },
      { id: "c5", doc: "night", ok: true, text: "Hears his call with insight; no flashbacks", why: "Rules out psychosis and PTSD." },
      { id: "c6", doc: "lab", ok: false, text: "Normal bloods", why: "Routine, and not about grief." },
      { id: "c7", doc: "dau", ok: false, text: "Daughter anxious at school", why: "A family concern, not her diagnosis." },
      { id: "c8", doc: "old", ok: false, text: "No illness before", why: "Background only; does not decide it." },
    ],
    chain: [
      { doc: "Referral", finding: "Eighteen months since the death", meaning: "Past the twelve-month line." },
      { doc: "Interview", finding: "Yearning plus several accessory symptoms", meaning: "Prolonged grief disorder." },
      { doc: "Husband", finding: "Beyond norms, not easing", meaning: "Not normal grief." },
    ],
    risk: "Prolonged grief raises suicide risk; ask directly. Her daughter's anxiety needs attention. Avoiding the river is safe, but watch for any wish to 'join him'.",
    formulation: [
      "Predisposing: the sudden death of a child.",
      "Precipitating: the drowning.",
      "Perpetuating: avoidance, keeping the bag packed as if he will return, stopping work.",
      "Protective: husband, daughter, faith community.",
      "Presenting: unremitting grief at eighteen months.",
    ],
    plan: [
      "Grief-focused therapy: telling the story, approaching avoided reminders, restoring roles.",
      "Ask about suicidal thoughts each session.",
      "Support for the daughter through the school counsellor.",
    ],
    errors: [
      "Treating as depression only and missing grief-focused work.",
      "Calling hearing his voice psychosis.",
    ],
  },
  {
    id: "cf-73",
    title: "After the shop closed for good",
    patient: "Mr Govind Patil, 58, former shop owner",
    setting: "Psychiatry OPD, civil hospital, Kolhapur",
    topic: "grief",
    level: 4,
    opening: [
      "Brought by his daughter two months after his wife's death: 'He has stopped eating and says he is a burden.'",
      "Mr Patil: 'I am worthless. I should have died, not her.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", key: true, lines: [
        "Low mood all day, every day for six weeks; no pleasure in anything, even his grandson.",
        "Feels worthless and a sinner in general, not only about his wife.",
        "Wakes at 3 am, has lost 6 kg, moves and speaks slowly.",
        "Thinks of hanging himself; has looked at the ceiling fan.",
      ] },
      { id: "dau", kind: "family", title: "Talk with his daughter", from: "Social worker", key: true, lines: [
        "'He does not even mention Mummy much. He just sits. He shut his shop and gave away the keys.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Depression scale: severe. Suicide intent: high.",
      ] },
      { id: "old", kind: "old-notes", title: "Past history", from: "Family doctor", lines: [
        "A depressive episode at 45 after a business loss, treated with tablets.",
      ] },
      { id: "lab", kind: "lab", title: "Bloods", from: "Laboratory", lines: [
        "Thyroid normal; sodium normal; mild anaemia.",
      ] },
      { id: "rx", kind: "rx", title: "Current tablets", from: "Prescription slip", lines: [
        "Amlodipine 5 mg.",
      ] },
      { id: "temple", kind: "family", title: "Call with a friend", from: "Social worker", lines: [
        "'He stopped coming to the bhajan group.'",
      ] },
    ],
    options: [
      { id: "mdd", label: "Major depression after the loss", why: "Right. Grief does not rule out depression. He has six weeks of pervasive low mood, loss of pleasure in everything, general worthlessness, early waking, weight loss, slowing and a suicide plan, with a past episode. This is a major depressive episode needing urgent care." },
      { id: "grief", label: "Normal grief two months after a death", why: "Normal grief comes in waves tied to the loss with self-esteem kept; his worthlessness and lost pleasure are pervasive." },
      { id: "pgd", label: "Grief disorder lasting past a year", why: "It has been only two months, and his symptoms are not centred on yearning for her." },
      { id: "adj", label: "Adjustment disorder with low mood", why: "He meets full criteria for a major depressive episode, which takes precedence." },
      { id: "ncd", label: "Early dementia with slowing", why: "His slowing came with severe low mood over weeks, not gradual cognitive decline." },
    ],
    answer: "mdd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "No pleasure even in his grandson", why: "Pervasive anhedonia." },
      { id: "c2", doc: "int", ok: true, text: "Worthless and a sinner in general", why: "Self-esteem lost, beyond grief." },
      { id: "c3", doc: "int", ok: true, text: "Early waking, weight loss, slowing", why: "Biological features." },
      { id: "c4", doc: "old", ok: true, text: "Past depressive episode", why: "Raises likelihood." },
      { id: "c5", doc: "dau", ok: true, text: "Rarely mentions his wife", why: "Not focused on the loss." },
      { id: "c6", doc: "rx", ok: false, text: "Takes amlodipine", why: "Not relevant here." },
      { id: "c7", doc: "lab", ok: false, text: "Mild anaemia", why: "Worth treating but not the answer." },
      { id: "c8", doc: "temple", ok: false, text: "Stopped the bhajan group", why: "Supportive but non-specific." },
    ],
    chain: [
      { doc: "Interview", finding: "Pervasive low mood, anhedonia, worthlessness, biological signs", meaning: "A depressive episode." },
      { doc: "Daughter", finding: "Not focused on the loss", meaning: "Not grief alone." },
      { doc: "Interview and scale", finding: "Suicide plan, high intent", meaning: "Urgent risk." },
    ],
    risk: "High suicide risk: older widowed man, a plan with a fan, giving away keys, past depression. Do not send home alone; same-day psychiatric review, remove means, family supervision.",
    formulation: [
      "Predisposing: past depressive episode.",
      "Precipitating: wife's death.",
      "Perpetuating: isolation, shutting the shop.",
      "Protective: an involved daughter, a grandson.",
      "Presenting: severe depression with suicidal plan.",
    ],
    plan: [
      "Same-day psychiatric review for medicine and possible admission; medicines are the psychiatrist's decision.",
      "Safety plan with the daughter; remove means.",
      "Grief and behavioural activation work once safe.",
    ],
    errors: [
      "Saying it is 'just grief' and sending him home.",
      "Missing the giving away of keys as a warning sign.",
    ],
  },
  {
    id: "cf-74",
    title: "Nine months without Papa",
    patient: "Tanmay Joshi, 14, Class 9",
    setting: "School counselling, CBSE school, Nashik",
    topic: "grief",
    level: 3,
    opening: [
      "Class teacher: 'Tanmay's marks have fallen. He sits alone. His father died nine months ago.'",
      "Tanmay: 'Everyone says move on. I cannot.'",
    ],
    moves: 4,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "School counsellor", key: true, lines: [
        "Thinks about his father every day and longs for him; checks old voice messages at night.",
        "Feels numb, that he has lost who he is, and avoids the cricket ground where they played.",
        "Feels intense loneliness; still enjoys gaming with his cousin.",
      ] },
      { id: "mom", kind: "family", title: "Talk at home", from: "School counsellor", key: true, lines: [
        "'It has got worse, not better. He will not go for the death anniversary preparations.'",
      ] },
      { id: "marks", kind: "school", title: "Report card", from: "Class teacher", lines: [
        "Fell from 85% to 58%.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "School counsellor", lines: [
        "Grief scale for young people: high. Depression scale: mild.",
      ] },
      { id: "sep", kind: "interview", title: "Questions about staying away", from: "School counsellor", lines: [
        "Goes to school and stays over at his cousin's without fear.",
      ] },
      { id: "med", kind: "lab", title: "Health check", from: "School doctor", lines: [
        "Healthy.",
      ] },
      { id: "fr", kind: "school", title: "Note from his sports coach", from: "Coach", lines: [
        "'Left the team after his father's death.'",
      ] },
    ],
    options: [
      { id: "pgd", label: "Grief disorder in a young person", why: "Right. For children and adolescents the time line is at least six months. At nine months he has daily yearning, identity loss, numbness, avoidance and loneliness that are worsening and impairing. That is prolonged grief disorder. Grief-focused work with his mother involved helps." },
      { id: "nor", label: "Normal grief that needs no help", why: "It is getting worse, not better, and is harming his studies and life." },
      { id: "mdd", label: "Depression with loss of all pleasure", why: "He still enjoys gaming with his cousin; his pain centres on his father." },
      { id: "sep", label: "Fear of being apart from his mother", why: "He goes to school and stays at his cousin's without fear." },
      { id: "adhd", label: "Inattention causing falling marks", why: "Marks fell after the death; there is no lifelong inattention." },
    ],
    answer: "pgd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Daily longing; checks old voice messages", why: "Yearning is the core symptom." },
      { id: "c2", doc: "int", ok: true, text: "Numb, lost identity, avoids the ground", why: "Accessory symptoms." },
      { id: "c3", doc: "mom", ok: true, text: "Worse, not better", why: "Abnormal course." },
      { id: "c4", doc: "marks", ok: true, text: "Marks from 85 to 58", why: "Shows clear impairment in study." },
      { id: "c5", doc: "sep", ok: true, text: "No fear of separation", why: "Rules out separation anxiety." },
      { id: "c6", doc: "med", ok: false, text: "Healthy", why: "Routine, rules out a physical cause." },
      { id: "c7", doc: "fr", ok: false, text: "Left the team", why: "Fits, but less specific." },
      { id: "c8", doc: "scale", ok: false, text: "Mild depression score", why: "Present but not the main picture." },
    ],
    chain: [
      { doc: "Teacher", finding: "Nine months since the death", meaning: "Past the six-month line for adolescents." },
      { doc: "Interview", finding: "Yearning with identity loss and avoidance", meaning: "Prolonged grief." },
      { doc: "Mother and marks", finding: "Worsening, impairing", meaning: "Not normal grief." },
    ],
    risk: "Ask about suicidal thoughts; bereaved adolescents have raised risk. Watch the death anniversary period closely.",
    formulation: [
      "Predisposing: close bond with his father.",
      "Precipitating: father's death.",
      "Perpetuating: avoidance of reminders and rituals; pressure to 'move on'.",
      "Protective: cousin, mother, school counsellor.",
      "Presenting: falling marks and withdrawal.",
    ],
    plan: [
      "Grief-focused sessions: memory book, approaching avoided places gradually.",
      "Guide his mother and teachers to allow grief rather than push 'move on'.",
      "Plan support around the death anniversary.",
    ],
    errors: [
      "Waiting twelve months as for adults.",
      "Treating the marks only.",
    ],
  },
  // ── Dissociative ────────────────────────────────────────────────────────
  {
    id: "cf-75",
    title: "Found at the railway station",
    patient: "Unknown man, about 45",
    setting: "Emergency, government hospital, Haridwar",
    topic: "dissociative",
    level: 4,
    opening: [
      "Railway police: 'Found sitting on a platform for two days. Cannot tell his name or where he is from.'",
      "The man: 'I do not know who I am. I am not worried.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Alert, attentive, can do arithmetic and learn new words normally.",
        "Cannot recall his name, family or past; seems unconcerned.",
        "No voices or odd beliefs.",
      ] },
      { id: "trace", kind: "police", title: "Missing person match", from: "GRP control room", key: true, lines: [
        "Matches a missing person from Lucknow: a businessman who left home a week ago, days after his business collapsed with large debts.",
      ] },
      { id: "scan", kind: "lab", title: "Scan and bloods", from: "Laboratory", lines: [
        "CT head normal. Sugar, sodium normal. Alcohol and drug screen negative.",
      ] },
      { id: "neuro", kind: "opd", title: "Neurology review", from: "Neurologist", lines: [
        "No head injury. No seizure features. New learning intact, which is unlike transient global amnesia.",
      ] },
      { id: "wife", kind: "family", title: "Call with the wife", from: "Social worker", lines: [
        "'He was ashamed. He said he could not face the lenders.'",
      ] },
      { id: "nurse", kind: "nurse", title: "Ward notes", from: "Staff nurse", lines: [
        "Eats, sleeps well, polite.",
      ] },
      { id: "rx", kind: "rx", title: "Belongings", from: "Police", lines: [
        "A one-way ticket and 300 rupees.",
      ] },
    ],
    options: [
      { id: "da", label: "Lost sense of self after severe stress", why: "Right. Loss of identity and personal past with intact new learning, after travel, following a severe stressor, with normal scans, no seizures, no drugs and no psychosis, is dissociative amnesia with dissociative fugue. Memories often return with safety and support; assess suicide risk given debt and shame." },
      { id: "tga", label: "A brief stroke-like memory episode", why: "In transient global amnesia identity is kept and new learning is lost; here it is the opposite." },
      { id: "hi", label: "Head injury with memory loss", why: "No injury history and the scan is normal." },
      { id: "mal", label: "Feigning illness to escape the lenders", why: "Possible, but the picture fits a real reaction to stress; judge carefully over time." },
      { id: "scz", label: "Psychosis with a confused identity", why: "No voices, odd beliefs or disorganisation." },
    ],
    answer: "da",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Cannot recall identity; new learning intact", why: "Dissociative pattern." },
      { id: "c2", doc: "trace", ok: true, text: "Left home after business collapse", why: "Severe stressor before onset." },
      { id: "c3", doc: "scan", ok: true, text: "Normal scan; drug screen negative", why: "Rules out organic and drug causes." },
      { id: "c4", doc: "neuro", ok: true, text: "No seizure; unlike transient global amnesia", why: "Neurological look-alikes excluded." },
      { id: "c5", doc: "int", ok: true, text: "No voices or odd beliefs", why: "Rules out psychosis." },
      { id: "c6", doc: "nurse", ok: false, text: "Sleeps well", why: "Non-specific; does not decide it." },
      { id: "c7", doc: "rx", ok: false, text: "One-way ticket", why: "Suggestive but not diagnostic." },
      { id: "c8", doc: "wife", ok: false, text: "Ashamed of the debts", why: "Context for risk, not the diagnosis itself." },
    ],
    chain: [
      { doc: "Interview", finding: "Lost identity, intact new learning", meaning: "Dissociative amnesia." },
      { doc: "Missing person match", finding: "Travel after severe stress", meaning: "With fugue." },
      { doc: "Scan and neurology", finding: "Normal", meaning: "Organic causes excluded." },
    ],
    risk: "Suicide risk is raised by shame and debt once memories return. He is vulnerable while wandering. Reunite safely with family and plan follow-up.",
    formulation: [
      "Predisposing: perhaps a tendency to avoid conflict.",
      "Precipitating: business collapse and debts.",
      "Perpetuating: shame, fear of lenders.",
      "Protective: a caring wife who searched for him.",
      "Presenting: identity loss after travel.",
    ],
    plan: [
      "Safe ward, calm reunion with his wife, no pressure to remember.",
      "Assess suicide risk as memories return.",
      "Problem-solving and debt counselling; follow-up therapy.",
    ],
    errors: [
      "Assuming feigning without assessment.",
      "Skipping the neurological work-up.",
    ],
  },
  {
    id: "cf-76",
    title: "The world through glass",
    patient: "Ishaan Verma, 20, engineering student",
    setting: "Student counselling centre, coaching hub, Kota",
    topic: "dissociative",
    level: 3,
    opening: [
      "Self-referred: 'For eight months I feel like I am watching myself in a film.'",
      "Ishaan: 'I know it is not real. I am scared I am going mad.'",
    ],
    moves: 4,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", key: true, lines: [
        "Feels detached from his body and thoughts; the world looks flat and foggy, most of the day.",
        "Knows it is only a feeling; no belief that he has changed or the world is fake.",
        "Began after an exam panic and a night of cannabis; continues without cannabis for six months.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", key: true, lines: [
        "Depersonalisation scale: high. Panic attacks: none in six months. Depression: mild.",
      ] },
      { id: "lab", kind: "lab", title: "Urine screen and EEG", from: "Laboratory", lines: [
        "Drug screen negative. EEG normal.",
      ] },
      { id: "fr", kind: "family", title: "Call with his roommate", from: "Counsellor", lines: [
        "'He talks normally. He keeps asking if he looks strange.'",
      ] },
      { id: "mom", kind: "family", title: "Call with his mother", from: "Counsellor", lines: [
        "'No illness in the family. He was a cheerful boy.'",
      ] },
      { id: "acad", kind: "school", title: "Coaching report", from: "Institute", lines: [
        "Test scores dropped; attendance fair.",
      ] },
      { id: "mse", kind: "opd", title: "Mental state", from: "Psychiatrist", lines: [
        "No hallucinations, no delusions. Anxious about the symptom.",
      ] },
    ],
    options: [
      { id: "dpdr", label: "Feeling unreal, reality testing intact", why: "Right. Persistent detachment from self and surroundings for eight months, with reality testing intact, continuing well after cannabis was stopped, with no panic attacks, no psychosis and a normal EEG, is depersonalisation/derealisation disorder. Psychoeducation and CBT that reduces checking help." },
      { id: "panic", label: "Unreality felt only during panic attacks", why: "He has had no panic attacks in six months and the feeling is constant." },
      { id: "scz", label: "Early psychosis with a changed reality", why: "Reality testing is intact; no hallucinations or delusions." },
      { id: "sub", label: "Ongoing effect of cannabis use", why: "He has not used for six months and the screen is negative." },
      { id: "tle", label: "Seizures from the temporal lobe", why: "The feeling is constant, not brief stereotyped episodes, and the EEG is normal." },
    ],
    answer: "dpdr",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Detached and unreal most of the day", why: "The core symptom, persistent." },
      { id: "c2", doc: "int", ok: true, text: "Knows it is only a feeling", why: "Reality testing intact." },
      { id: "c3", doc: "scale", ok: true, text: "No panic attacks in six months", why: "Not only during panic." },
      { id: "c4", doc: "lab", ok: true, text: "Drug screen negative; EEG normal", why: "Rules out drug and seizure causes." },
      { id: "c5", doc: "mse", ok: true, text: "No hallucinations or delusions", why: "Rules out psychosis." },
      { id: "c6", doc: "acad", ok: false, text: "Test scores dropped", why: "Impact, not diagnostic." },
      { id: "c7", doc: "mom", ok: false, text: "No family illness", why: "Background only; does not decide it." },
      { id: "c8", doc: "fr", ok: false, text: "Asks if he looks strange", why: "Checking that maintains it, not the diagnosis." },
    ],
    chain: [
      { doc: "Interview", finding: "Constant unreality, insight kept", meaning: "Depersonalisation and derealisation." },
      { doc: "Scales and lab", finding: "No panic, drug or seizure cause", meaning: "Look-alikes excluded." },
      { doc: "Mental state", finding: "No psychosis", meaning: "Reality testing intact." },
    ],
    risk: "Low; anxiety about 'going mad' and coaching stress can raise low mood. Ask about suicidal thoughts in high-pressure coaching settings.",
    formulation: [
      "Predisposing: anxious temperament, high pressure.",
      "Precipitating: exam panic and a night of cannabis.",
      "Perpetuating: checking and fear of insanity.",
      "Protective: insight, supportive family.",
      "Presenting: unreal feelings for eight months.",
    ],
    plan: [
      "Explain the condition clearly: common, not dangerous, not madness.",
      "CBT to reduce checking and catastrophic beliefs; grounding.",
      "Avoid cannabis; review mood.",
    ],
    errors: [
      "Calling it psychosis.",
      "Blaming cannabis alone after six months clean.",
    ],
  },
  {
    id: "cf-77",
    title: "Fits only at home",
    patient: "Pooja Kumari, 19, B.A. student",
    setting: "Neurology and psychiatry liaison clinic, medical college, Patna",
    topic: "dissociative",
    level: 4,
    opening: [
      "Neurologist: 'Daily attacks, on two antiepileptics, no response. Video EEG done. Please see.'",
      "Her mother: 'She falls and shakes when her uncle comes home.'",
    ],
    moves: 5,
    docs: [
      { id: "veeg", kind: "lab", title: "Video EEG report", from: "Neurophysiology", key: true, lines: [
        "Three typical attacks recorded: eyes tightly closed, side-to-side head movements, waxing and waning shaking for ten minutes.",
        "EEG during attacks: normal background, no seizure activity.",
      ] },
      { id: "int", kind: "interview", title: "Private interview", from: "Clinical psychologist", key: true, lines: [
        "Alone, she says her uncle touched her at night two years ago, when she was 17 and still visits.",
        "Attacks began a month after; she remembers parts of them.",
        "Feels she has no control over the attacks.",
      ] },
      { id: "rx", kind: "rx", title: "Current prescription", from: "Prescription slip", lines: [
        "Levetiracetam and valproate.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Trauma checklist: high. Depression: moderate. Dissociation: high.",
      ] },
      { id: "mom", kind: "family", title: "Talk with her mother", from: "Social worker", lines: [
        "'Never at college, only at home. The doctors say no epilepsy.'",
      ] },
      { id: "nurse", kind: "nurse", title: "Ward notes", from: "Staff nurse", lines: [
        "No tongue bite, no incontinence, no injury in attacks.",
      ] },
      { id: "cbc", kind: "lab", title: "Bloods", from: "Laboratory", lines: [
        "Normal; valproate level in range.",
      ] },
    ],
    options: [
      { id: "fnd", label: "Functional seizures linked to abuse", why: "Right. Typical attacks captured on video EEG with no seizure activity, closed eyes, side-to-side movements and long waxing shaking, starting after sexual abuse, are functional (dissociative) seizures. Antiepileptics do not help. Explain the diagnosis clearly and, since the abuse involved her as a minor, follow the POCSO reporting duty." },
      { id: "epi", label: "Epilepsy not yet controlled by tablets", why: "Video EEG shows no seizure activity during typical attacks." },
      { id: "mal", label: "Faking attacks to avoid her uncle", why: "She feels no control and the attacks are not produced on purpose; that is the difference from feigning." },
      { id: "did", label: "Identity states taking turns in attacks", why: "There are no separate identity states or everyday memory gaps." },
      { id: "panic", label: "Panic attacks with fainting", why: "The attacks are long shaking episodes, not peaking fear." },
    ],
    answer: "fnd",
    claims: [
      { id: "c1", doc: "veeg", ok: true, text: "No seizure activity during typical attacks", why: "Gold-standard evidence." },
      { id: "c2", doc: "veeg", ok: true, text: "Eyes closed; side-to-side head; waxing shaking", why: "Positive signs of functional seizures." },
      { id: "c3", doc: "int", ok: true, text: "Began after abuse by her uncle", why: "A link, though not required for diagnosis." },
      { id: "c4", doc: "int", ok: true, text: "Feels no control over attacks", why: "Not deliberately produced." },
      { id: "c5", doc: "nurse", ok: true, text: "No tongue bite or injury", why: "Supports functional seizures." },
      { id: "c6", doc: "cbc", ok: false, text: "Valproate level in range", why: "Shows the drug is taken, not the diagnosis." },
      { id: "c7", doc: "rx", ok: false, text: "On two antiepileptics", why: "Treatment history, not evidence." },
      { id: "c8", doc: "mom", ok: false, text: "Only at home", why: "Suggestive but not decisive alone." },
    ],
    chain: [
      { doc: "Video EEG", finding: "Typical attacks without seizure activity", meaning: "Functional seizures." },
      { doc: "Private interview", finding: "Abuse by her uncle, ongoing contact", meaning: "Trigger and a safety duty." },
      { doc: "Ward notes", finding: "No injury, no tongue bite", meaning: "Supports the diagnosis." },
    ],
    risk: "She was a minor when abused and the abuser still visits: report under POCSO without delay and plan her safety. Depression and trauma raise self-harm risk. Antiepileptics should be reviewed by the neurologist.",
    formulation: [
      "Predisposing: abuse at 17.",
      "Precipitating: ongoing visits by the abuser.",
      "Perpetuating: fear, secrecy, a medical label of epilepsy.",
      "Protective: a mother who believes her, college life.",
      "Presenting: daily attacks.",
    ],
    plan: [
      "Report the abuse without delay and plan safety with her and her mother.",
      "Explain functional seizures positively; neurologist to review antiepileptics.",
      "Trauma-focused therapy and seizure management CBT.",
    ],
    errors: [
      "Calling it 'just stress' or 'drama'.",
      "Missing the abuse disclosure and reporting duty.",
    ],
  },
  {
    id: "cf-78",
    title: "The goddess after quarrels",
    patient: "Mrs Kamla Devi, 26, homemaker",
    setting: "Psychiatry OPD, district hospital, Ballia",
    topic: "dissociative",
    level: 4,
    opening: [
      "Brought by her husband: 'For five months she becomes Devi Maa and shouts at my mother. The ojha could not stop it.'",
      "Mrs Devi: 'I do not know what happens. I feel tired after.'",
    ],
    moves: 5,
    docs: [
      { id: "mom", kind: "family", title: "Talk with her own mother", from: "Social worker", key: true, lines: [
        "'In our village, women get Devi at Navratri and everyone knows it is holy. This is different: at home, after fights, and she cries after that she wants it to stop.'",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", key: true, lines: [
        "Married a year ago; mother-in-law taunts her over dowry and not conceiving.",
        "Episodes come after quarrels; a deep voice demands respect; afterwards she remembers little.",
        "Between episodes no voices, no odd beliefs; mood sad about the marriage.",
      ] },
      { id: "eeg", kind: "lab", title: "EEG and bloods", from: "Laboratory", lines: [
        "Normal.",
      ] },
      { id: "nurse", kind: "nurse", title: "Observed episode", from: "Staff nurse", lines: [
        "Eyes rolling, swaying, speaks as the goddess for twenty minutes, then sleeps.",
      ] },
      { id: "hus", kind: "family", title: "Talk with her husband", from: "Social worker", lines: [
        "'When she becomes Devi, my mother stops taunting her for a few days.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Dissociation: high. Depression: mild.",
      ] },
      { id: "temple", kind: "old-notes", title: "Ojha's note", from: "Local healer", lines: [
        "'Did puja three times. It returns.'",
      ] },
    ],
    options: [
      { id: "pt", label: "Unwanted trance with an outside identity", why: "Right. Episodes in which her identity is replaced by an outside one, unwanted, outside accepted religious practice, triggered by family conflict, with normal EEG and no psychosis, fit possession trance disorder. The episodes also bring relief from taunting, which keeps them going. Work on the family stress respectfully." },
      { id: "did", label: "Several identity states with memory gaps", why: "She has one outside identity in short trances, not multiple personality states with everyday gaps." },
      { id: "scz", label: "Psychosis with religious delusions", why: "She has no voices or delusions between episodes." },
      { id: "epi", label: "Seizures from the temporal lobe", why: "Episodes follow quarrels and the EEG is normal." },
      { id: "nor", label: "Accepted religious experience", why: "Her own mother and she herself say it differs from accepted practice and is unwanted." },
    ],
    answer: "pt",
    claims: [
      { id: "c1", doc: "mom", ok: true, text: "Different from Navratri possession; unwanted", why: "Outside cultural norms; involuntary." },
      { id: "c2", doc: "int", ok: true, text: "Episodes after quarrels with the mother-in-law", why: "A clear stress trigger." },
      { id: "c3", doc: "int", ok: true, text: "No psychosis between episodes", why: "Rules out schizophrenia." },
      { id: "c4", doc: "eeg", ok: true, text: "Normal EEG", why: "Against epilepsy." },
      { id: "c5", doc: "nurse", ok: true, text: "Speaks as the goddess, then sleeps", why: "Trance with an outside identity." },
      { id: "c6", doc: "temple", ok: false, text: "Puja done three times", why: "Treatment history; does not decide the diagnosis." },
      { id: "c7", doc: "hus", ok: false, text: "Taunting stops for days", why: "A maintaining factor, not the diagnosis itself." },
      { id: "c8", doc: "scale", ok: false, text: "Mild depression score", why: "Present, not central." },
    ],
    chain: [
      { doc: "Her mother", finding: "Unwanted, outside accepted practice", meaning: "A disorder, not a ritual." },
      { doc: "Interview and nurse", finding: "Outside identity in trances after conflict", meaning: "Possession trance." },
      { doc: "EEG and mental state", finding: "Normal, no psychosis", meaning: "Look-alikes excluded." },
    ],
    risk: "Dowry harassment is a serious risk; ask about violence and her safety. Depression and hopelessness about the marriage raise self-harm risk.",
    formulation: [
      "Predisposing: limited power in the new home, cultural idiom of possession.",
      "Precipitating: taunts about dowry and conception.",
      "Perpetuating: episodes bring relief from taunting.",
      "Protective: her own mother's support, a husband who brought her.",
      "Presenting: repeated trances at home.",
    ],
    plan: [
      "Respect beliefs; explain the stress link to the family without blame.",
      "Family sessions on the conflict; safety and legal information on dowry harassment.",
      "Individual therapy for coping and mood.",
    ],
    errors: [
      "Dismissing all possession as illness, or all as culture.",
      "Missing dowry harassment.",
    ],
  },
  // ── Trauma and stress ───────────────────────────────────────────────────
  {
    id: "cf-79",
    title: "Ten days after the bus",
    patient: "Ritu Negi, 22, nursing student",
    setting: "Psychology OPD, medical college, Shimla",
    topic: "trauma",
    level: 3,
    opening: [
      "Referral from the casualty doctor: 'Survived a bus that fell into a gorge ten days ago. Not sleeping, dazed.'",
      "Ritu: 'It feels like a dream. I keep seeing the window break.'",
    ],
    moves: 4,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", key: true, lines: [
        "Flashbacks of the window breaking, nightmares, dazed and unreal feeling, cannot recall parts of the fall.",
        "Avoids buses and the news; jumps at loud noises; cannot sleep; irritable.",
        "Symptoms began on the day and have continued every day.",
      ] },
      { id: "date", kind: "old-notes", title: "Casualty record", from: "District hospital", key: true, lines: [
        "Bus accident ten days ago; three passengers died. Minor cuts only.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Acute stress checklist: high, with dissociation.",
      ] },
      { id: "mom", kind: "family", title: "Call with her mother", from: "Social worker", lines: [
        "'She was fine before. Now she does not want to go back to hostel.'",
      ] },
      { id: "lab", kind: "lab", title: "Scan", from: "Radiology", lines: [
        "CT head normal; no head injury.",
      ] },
      { id: "class", kind: "school", title: "Nursing school note", from: "Tutor", lines: [
        "Leave granted for two weeks.",
      ] },
      { id: "past", kind: "old-notes", title: "Past history", from: "Family doctor", lines: [
        "No past mental illness.",
      ] },
    ],
    options: [
      { id: "asd", label: "Stress disorder in the first month", why: "Right. After a life-threatening event, she has intrusions, dissociation, avoidance and arousal, starting at once and lasting ten days. Between three days and one month after trauma this is acute stress disorder. Trauma-focused CBT helps if symptoms stay severe; avoid routine single-session debriefing." },
      { id: "ptsd", label: "PTSD after the bus accident", why: "PTSD needs symptoms lasting more than one month; it has been ten days." },
      { id: "adj", label: "Adjustment reaction to the accident", why: "Her symptoms fit the trauma pattern with intrusions and dissociation." },
      { id: "hi", label: "Head injury causing confusion", why: "She had no head injury and the CT is normal." },
      { id: "nor", label: "Normal response needing nothing", why: "Her symptoms are severe and impairing; she needs monitoring and support." },
    ],
    answer: "asd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Flashbacks, dazed, cannot recall parts", why: "Intrusions and dissociation." },
      { id: "c2", doc: "int", ok: true, text: "Avoids buses; startles; no sleep", why: "Avoidance and arousal." },
      { id: "c3", doc: "date", ok: true, text: "Accident ten days ago with deaths", why: "Trauma and time frame." },
      { id: "c4", doc: "lab", ok: true, text: "Normal CT, no head injury", why: "Rules out an organic cause." },
      { id: "c5", doc: "scale", ok: true, text: "High acute stress checklist", why: "Supports severity." },
      { id: "c6", doc: "class", ok: false, text: "Leave for two weeks", why: "Practical detail." },
      { id: "c7", doc: "past", ok: false, text: "No past illness", why: "Background only; does not decide it." },
      { id: "c8", doc: "mom", ok: false, text: "Does not want to go back", why: "Non-specific; fits many problems." },
    ],
    chain: [
      { doc: "Casualty record", finding: "Life-threatening event ten days ago", meaning: "Trauma exposure in the acute window." },
      { doc: "Interview", finding: "Intrusions, dissociation, avoidance, arousal", meaning: "Acute stress disorder." },
      { doc: "Plan", finding: "Review at one month", meaning: "Watch for PTSD." },
    ],
    risk: "Low suicide risk now; ask. Watch for persistence beyond one month and for survivor guilt.",
    formulation: [
      "Predisposing: none known.",
      "Precipitating: bus crash with deaths.",
      "Perpetuating: avoidance and sleep loss.",
      "Protective: family support, nursing tutors.",
      "Presenting: dazed, sleepless, flashbacks.",
    ],
    plan: [
      "Practical support, sleep routine, psychoeducation.",
      "Trauma-focused CBT if severe; no routine debriefing.",
      "Review at four weeks for PTSD.",
    ],
    errors: [
      "Diagnosing PTSD at ten days.",
      "Pushing her to retell every detail in one session.",
    ],
  },
  {
    id: "cf-80",
    title: "After the layoff email",
    patient: "Mr Arvind Menon, 44, IT project manager",
    setting: "Employee assistance programme, Kochi",
    topic: "trauma",
    level: 2,
    opening: [
      "Self-referred through his company's support line two months after losing his job.",
      "Mr Menon: 'I cannot stop thinking about it. I feel useless.'",
    ],
    moves: 4,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Counselling psychologist", key: true, lines: [
        "Preoccupied with the layoff; worried and low, but enjoys walks with his daughter.",
        "Sleep a little poor; appetite fine; no thoughts of death.",
        "Started two weeks after the layoff email.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Counselling psychologist", key: true, lines: [
        "Depression scale: mild, below an episode. Anxiety scale: mild.",
      ] },
      { id: "wife", kind: "family", title: "Talk with his wife", from: "Counsellor", lines: [
        "'He has stopped applying for jobs. Sits with the laptop but does not send anything.'",
      ] },
      { id: "past", kind: "old-notes", title: "Past history", from: "Family doctor", lines: [
        "No past mental illness.",
      ] },
      { id: "money", kind: "work", title: "Severance letter", from: "HR", lines: [
        "Three months' pay.",
      ] },
      { id: "lab", kind: "lab", title: "Health check", from: "Clinic", lines: [
        "Normal.",
      ] },
      { id: "fr", kind: "family", title: "Call with a friend", from: "Counsellor", lines: [
        "'He jokes less, but he came to my son's birthday.'",
      ] },
    ],
    options: [
      { id: "adj", label: "Adjustment disorder after job loss", why: "Right. Low mood and worry starting within three months of a clear stressor, impairing enough to stop job applications, without meeting full criteria for a depressive episode or another disorder, is adjustment disorder with mixed anxiety and depressed mood. Problem-solving and brief CBT help." },
      { id: "mdd", label: "Major depression after the layoff", why: "He keeps pleasure, has no death thoughts and scores below an episode." },
      { id: "gad", label: "Worry about many things for six months", why: "His worry centres on the layoff and has lasted two months." },
      { id: "ptsd", label: "Trauma reaction to the layoff", why: "A layoff is not a life-threatening event and there are no intrusions of the PTSD type." },
      { id: "nor", label: "Ordinary stress needing no help", why: "It is stopping him from applying for jobs; brief help is worthwhile." },
    ],
    answer: "adj",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Started two weeks after the layoff", why: "Within three months of the stressor." },
      { id: "c2", doc: "scale", ok: true, text: "Mild scores, below an episode", why: "Does not meet another disorder." },
      { id: "c3", doc: "wife", ok: true, text: "Stopped applying for jobs", why: "Shows the reaction is impairing." },
      { id: "c4", doc: "int", ok: true, text: "Enjoys walks; no death thoughts", why: "Against a depressive episode." },
      { id: "c5", doc: "past", ok: true, text: "No past mental illness", why: "Not a recurrence of another disorder." },
      { id: "c6", doc: "money", ok: false, text: "Three months' pay", why: "Context only, not a symptom." },
      { id: "c7", doc: "lab", ok: false, text: "Normal health check", why: "Routine, rules out little." },
      { id: "c8", doc: "fr", ok: false, text: "Came to a birthday", why: "Supports but not key." },
    ],
    chain: [
      { doc: "Interview", finding: "Onset after a clear stressor", meaning: "Stress-related." },
      { doc: "Scales", finding: "Below full disorder thresholds", meaning: "Not depression or GAD." },
      { doc: "Wife", finding: "Stopped applying", meaning: "Impairing: adjustment disorder." },
    ],
    risk: "Low now. Job loss raises risk in middle-aged men; review for low mood and drinking as savings run down.",
    formulation: [
      "Predisposing: identity built around work.",
      "Precipitating: sudden layoff.",
      "Perpetuating: avoidance of applications, shame.",
      "Protective: supportive wife, severance pay, friends.",
      "Presenting: low mood and worry.",
    ],
    plan: [
      "Problem-solving therapy: small daily job-search steps.",
      "Brief CBT for 'useless' thoughts.",
      "Review in a month; screen for depression and alcohol.",
    ],
    errors: [
      "Labelling every low mood after a loss as depression.",
      "Ignoring the impairment because 'anyone would feel this'.",
    ],
  },
];
