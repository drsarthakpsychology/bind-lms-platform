/**
 * Case files, set G: later life and the brain. Original teaching cases;
 * names, places and details are invented. Server only.
 */
import type { CaseFile } from "./types";

export const CASES_G: CaseFile[] = [
  {
    id: "cf-31",
    title: "Worse after each spell",
    patient: "Mr Balwant Singh, 71, retired army havildar",
    setting: "Memory clinic, military hospital, Jalandhar",
    topic: "neurocognitive",
    level: 4,
    opening: [
      "Referral from his physician: 'Memory and walking worse over two years. Diabetic, hypertensive, smoker. Please assess.'",
      "His son: 'He was fine, then after a dizzy spell he got worse, then steady, then another spell.'",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Call with his son", from: "Psychology intern", key: true, lines: [
        "'Two years ago after a dizzy spell his speech was slurred for a day. After that he became slower and forgot things.'",
        "'Steady for some months, then last winter his left hand became weak for a week and since then he is worse again.'",
        "'He cries easily at small things now, which he never did.'",
      ] },
      { id: "scan", kind: "lab", title: "MRI brain report", from: "Radiology", key: true, lines: [
        "Multiple small old infarcts in the deep white matter and right basal ganglia. Extensive white matter changes. Hippocampi relatively preserved.",
      ] },
      { id: "cog", kind: "scale", title: "Cognitive testing", from: "Clinical psychologist", lines: [
        "Slow thinking, poor planning and switching; recall helped by cues. Orientation fair.",
      ] },
      { id: "nurse", kind: "nurse", title: "Clinic nurse notes", from: "Clinic nurse", lines: [
        "BP 172/98. Blood sugar 240 random. Walks with small steps, slightly unsteady.",
      ] },
      { id: "rx", kind: "rx", title: "Medicine strips", from: "Brought by his son", lines: [
        "Amlodipine and metformin, taken 'when he remembers'. No aspirin or statin.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "B12 and thyroid normal. HbA1c high. Cholesterol high.",
      ] },
      { id: "old", kind: "old-notes", title: "Army discharge medical", from: "Service record", lines: [
        "'Fit. Excellent marksman. Smoker, 20 a day.'",
      ] },
    ],
    options: [
      { id: "vasc", label: "Vascular neurocognitive disorder", why: "Right. A stepwise decline after stroke-like episodes, slowed thinking and poor executive function with cues helping recall, emotional lability, a small-stepped gait, many small infarcts and white matter disease on MRI, and heavy vascular risk fit vascular neurocognitive disorder." },
      { id: "ad", label: "Alzheimer's disease of late onset", why: "Alzheimer's is a slow, steady decline led by memory, with hippocampal shrinkage. His course is stepwise, his memory is helped by cues and the MRI shows infarcts." },
      { id: "lewy", label: "Lewy body dementia with falls", why: "There are no visual hallucinations, fluctuating alertness or marked parkinsonism." },
      { id: "dep", label: "Depression with slowed thinking", why: "He is tearful at times, which can be emotional lability after strokes, but the stepwise decline and the MRI point to vascular disease." },
      { id: "nph", label: "Normal pressure hydrocephalus", why: "NPH brings a magnetic gait, incontinence and enlarged ventricles on the scan; his MRI shows infarcts, not hydrocephalus." },
    ],
    answer: "vasc",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "Worse after each dizzy spell, steady in between", why: "A stepwise course typical of vascular disease." },
      { id: "c2", doc: "scan", ok: true, text: "Many small old infarcts and white matter changes", why: "The vascular brain picture." },
      { id: "c3", doc: "cog", ok: true, text: "Slow, poor planning, recall helped by cues", why: "A subcortical, executive profile." },
      { id: "c4", doc: "nurse", ok: true, text: "BP 172/98 and a high blood sugar", why: "Uncontrolled vascular risk." },
      { id: "c5", doc: "lab", ok: false, text: "B12 normal", why: "Rules out one cause; not diagnostic." },
      { id: "c6", doc: "old", ok: false, text: "An excellent marksman", why: "This has no bearing on the diagnosis here." },
      { id: "c7", doc: "cog", ok: false, text: "Orientation fair", why: "Does not decide the type of dementia." },
    ],
    chain: [
      { doc: "Son", finding: "Stepwise decline after stroke-like spells", meaning: "Vascular course." },
      { doc: "MRI", finding: "Multiple small infarcts, white matter disease", meaning: "Confirms vascular damage." },
      { doc: "Testing", finding: "Executive slowing, cued recall", meaning: "Vascular profile." },
      { doc: "Nurse and strips", finding: "Uncontrolled BP and sugar, missed medicines", meaning: "Risk still active and treatable." },
    ],
    risk: "Further strokes if BP, sugar and smoking are not controlled; falls from his gait; missed medicines. Raise with the physician and psychiatrist. Ask about low mood, common after strokes.",
    formulation: [
      "Predisposing: decades of smoking, diabetes and hypertension.",
      "Precipitating: small strokes over two years.",
      "Perpetuating: missed medicines, no secondary prevention.",
      "Protective: an attentive son, a disciplined past.",
      "Presenting: memory and walking worse.",
    ],
    plan: [
      "Share the vascular picture with the physician: risk control can slow further decline.",
      "A pill organiser and a family member to supervise medicines.",
      "Cognitive stimulation, walking with support, fall prevention at home.",
      "Psychoeducation for the son about emotional lability and caregiver support.",
    ],
    errors: [
      "Calling every dementia Alzheimer's.",
      "Ignoring blood pressure and sugar as part of the mental health plan.",
      "Taking tearfulness as depression only.",
    ],
  },
  {
    id: "cf-32",
    title: "Children in the garden",
    patient: "Mrs Lucy Pinto, 76, retired nurse",
    setting: "Geriatric psychiatry OPD, Goa",
    topic: "neurocognitive",
    level: 5,
    opening: [
      "Daughter's letter: 'Mummy sees small children playing in the garden at night. A doctor gave her haloperidol and she became stiff as a log.'",
      "Mrs Pinto: 'They are real. They wear red caps.'",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Call with her daughter", from: "Psychology intern", key: true, lines: [
        "'Some days she is sharp and does the crossword, other days she stares and is muddled.'",
        "'For years she has shouted and kicked in her sleep, as if fighting someone.'",
        "'Her hands shake a little and she shuffles.'",
      ] },
      { id: "rx", kind: "rx", title: "Casualty slip", from: "Two weeks ago", key: true, lines: [
        "'Inj. haloperidol 5 mg for agitation.' Next day: 'Rigid, drowsy, could not walk, admitted for two days.'",
      ] },
      { id: "cog", kind: "scale", title: "Cognitive testing", from: "Clinical psychologist", lines: [
        "Attention and visuospatial skills poor (cannot copy overlapping shapes). Memory relatively better.",
      ] },
      { id: "nurse", kind: "nurse", title: "Clinic nurse notes", from: "Clinic nurse", lines: [
        "Slow, masked face, mild rigidity in both arms. Standing BP drops by 25.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests and scan", from: "Laboratory and radiology", lines: [
        "Sodium, calcium, B12, thyroid normal. Urine normal. CT: mild atrophy.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", lines: [
        "Alert today; describes the children in detail; not frightened by them. Mood fair. No thoughts of suicide.",
      ] },
      { id: "old", kind: "old-notes", title: "Neurology note, three years ago", from: "Neurologist", lines: [
        "'Possible REM sleep behaviour disorder. Advised a safe bedroom.'",
      ] },
    ],
    options: [
      { id: "lewy", label: "Dementia with Lewy bodies", why: "Right. Fluctuating attention and alertness, recurrent well-formed visual hallucinations, parkinsonism, years of REM sleep behaviour disorder, poor visuospatial skills with better memory, and severe sensitivity to haloperidol are core and supportive features of Lewy body dementia." },
      { id: "ad", label: "Alzheimer's disease with psychosis", why: "Alzheimer's is memory-led. Her memory is relatively better, with fluctuation, early hallucinations and parkinsonism that point to Lewy body disease." },
      { id: "delir", label: "Delirium from an infection", why: "Delirium should be excluded at every change, but her tests are normal and the fluctuation has lasted months with a long sleep history." },
      { id: "pdd", label: "Parkinson's disease with later dementia", why: "In Parkinson's disease dementia, movement problems come at least a year before dementia. Here the cognitive and hallucination symptoms came with or before the parkinsonism." },
      { id: "scz", label: "A late-onset psychotic disorder", why: "Visual hallucinations with fluctuation, parkinsonism and cognitive change point to a neurodegenerative cause, not a primary psychosis." },
    ],
    answer: "lewy",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "Sharp some days, staring and muddled on others", why: "Fluctuating cognition, a core feature." },
      { id: "c2", doc: "rx", ok: true, text: "Became rigid and could not walk after one dose of haloperidol", why: "Severe antipsychotic sensitivity, a warning sign of Lewy body disease." },
      { id: "c3", doc: "old", ok: true, text: "Years of shouting and kicking in her sleep", why: "REM sleep behaviour disorder often precedes Lewy body dementia." },
      { id: "c4", doc: "cog", ok: true, text: "Poor visuospatial skills with relatively better memory", why: "A typical cognitive profile." },
      { id: "c5", doc: "lab", ok: false, text: "Mild atrophy on CT", why: "A common finding that does not separate the options." },
      { id: "c6", doc: "int", ok: false, text: "Not frightened by the children", why: "Common, but not diagnostic." },
      { id: "c7", doc: "lab", ok: true, text: "Urine normal", why: "Rules out delirium from a urine infection, a look-alike on the list." },
      { id: "c9", doc: "nurse", ok: false, text: "Masked face and mild rigidity", why: "Also seen with other causes of parkinsonism, so weak on its own." },
    ],
    chain: [
      { doc: "Daughter", finding: "Fluctuation, years of dream enactment, tremor and shuffling", meaning: "Core features of Lewy body disease." },
      { doc: "Casualty slip", finding: "Severe reaction to haloperidol", meaning: "Antipsychotic sensitivity: a safety warning." },
      { doc: "Testing", finding: "Visuospatial and attention deficits", meaning: "Typical profile." },
      { doc: "Nurse", finding: "Parkinsonism and a large drop in standing BP", meaning: "Falls risk and autonomic involvement." },
    ],
    risk: "Severe reactions to antipsychotics: put a clear warning in her file and tell every doctor. Falls from parkinsonism and low standing BP. Injury during dream enactment. Raise all with the psychiatrist.",
    formulation: [
      "Predisposing: a neurodegenerative disease, with years of sleep warning signs.",
      "Precipitating: progression over the last year.",
      "Perpetuating: being treated as 'psychotic' with antipsychotics; night-time confusion.",
      "Protective: an observant daughter, a nurse's insight into her own health.",
      "Presenting: children in the garden at night.",
    ],
    plan: [
      "Share the Lewy body picture and the haloperidol reaction with the psychiatrist and neurologist.",
      "Teach the family not to argue with the hallucinations; good lighting at night; fall prevention.",
      "A safe bedroom for dream enactment.",
      "Caregiver support for the daughter.",
    ],
    errors: [
      "Giving antipsychotics for the hallucinations without knowing the diagnosis.",
      "Calling it Alzheimer's because she is old and forgetful.",
      "Missing the sleep history.",
    ],
  },
  {
    id: "cf-33",
    title: "Stories that fill the gaps",
    patient: "Mr Ramesh Iyer, 56, unemployed accountant",
    setting: "De-addiction ward, government hospital, Chennai",
    topic: "substance",
    level: 5,
    opening: [
      "Ward round note: 'Admitted three months ago with confusion and unsteady walking after years of drinking. Now alert but cannot remember anything new.'",
      "Mr Iyer, smiling: 'I went to the bank this morning and met the manager.' He has not left the ward.",
    ],
    moves: 5,
    docs: [
      { id: "old", kind: "old-notes", title: "Admission notes, three months ago", from: "Medicine ward", key: true, lines: [
        "'Confused, eyes flicking side to side, could not walk straight. Heavy daily drinker, poor diet. Thiamine given late, on day 3.'",
      ] },
      { id: "cog", kind: "scale", title: "Cognitive testing", from: "Clinical psychologist", key: true, lines: [
        "Cannot recall a short story after five minutes even with cues. Cannot learn new names. Attention and reasoning fairly intact.",
        "Remembers his school and college clearly; recent years are patchy.",
      ] },
      { id: "nurse", kind: "nurse", title: "Ward nurse notes", from: "Ward nurse", lines: [
        "'Polite. Introduces himself to the same nurse every morning. Tells different stories about where he went.'",
        "Walks with a wide base. No tremor now.",
      ] },
      { id: "fam", kind: "family", title: "Call with his sister", from: "Psychology intern", lines: [
        "'He drank a bottle of rum a day for fifteen years and hardly ate.'",
        "'He is calm now, not confused like before, but he cannot remember my visit an hour later.'",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Liver enzymes raised. MCV high. Sodium and sugar normal. Thyroid normal.",
      ] },
      { id: "scan", kind: "lab", title: "MRI brain", from: "Radiology", lines: [
        "Shrunken mammillary bodies; mild generalised atrophy.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", lines: [
        "Cheerful; unaware of how much he forgets. Denies any memory problem.",
      ] },
    ],
    options: [
      { id: "ks", label: "Korsakoff syndrome after Wernicke's", why: "Right. After a Wernicke's episode (confusion, abnormal eye movements, unsteady gait) in a heavy drinker given thiamine late, he now has a severe inability to form new memories with gaps in recent years, fluent confabulation and fairly intact attention, with shrunken mammillary bodies, fitting Korsakoff syndrome." },
      { id: "ad", label: "Early-onset Alzheimer's disease, slow decline", why: "His amnesia began abruptly after a Wernicke's episode in a heavy drinker, with mammillary body shrinkage. Alzheimer's develops slowly with wider cognitive decline." },
      { id: "delir", label: "Ongoing delirium from alcohol", why: "He is alert with good attention; delirium has resolved. The remaining problem is memory." },
      { id: "fact", label: "Making up stories on purpose", why: "Confabulation is not lying; he is unaware his stories are false." },
      { id: "dep", label: "Depression with poor memory", why: "He is cheerful and unaware; the memory loss is severe and organic." },
    ],
    answer: "ks",
    claims: [
      { id: "c1", doc: "old", ok: true, text: "Confusion, flicking eyes and unsteady walking, thiamine given late", why: "A Wernicke's episode that preceded the amnesia." },
      { id: "c2", doc: "cog", ok: true, text: "Cannot learn new information even with cues", why: "Severe anterograde amnesia." },
      { id: "c3", doc: "nurse", ok: true, text: "Tells different stories about where he went", why: "Filling memory gaps with stories he believes: confabulation." },
      { id: "c4", doc: "scan", ok: true, text: "Shrunken mammillary bodies", why: "A typical finding after thiamine deficiency." },
      { id: "c5", doc: "lab", ok: false, text: "Thyroid normal", why: "This does not point to one diagnosis over another." },
      { id: "c6", doc: "nurse", ok: false, text: "No tremor now", why: "Withdrawal has settled; not diagnostic." },
      { id: "c7", doc: "int", ok: false, text: "Cheerful", why: "Not a criterion." },
    ],
    chain: [
      { doc: "Admission notes", finding: "Wernicke's triad, late thiamine", meaning: "The cause." },
      { doc: "Cognitive testing", finding: "Cannot form new memories, attention intact", meaning: "Amnesic syndrome." },
      { doc: "Nurse", finding: "Confabulation", meaning: "Typical of Korsakoff." },
      { doc: "MRI", finding: "Mammillary body shrinkage", meaning: "Supports the diagnosis." },
    ],
    risk: "Cannot live safely alone yet: he forgets meals, medicines and where he is going. Relapse to drinking would cause further brain damage. Plan supervised care.",
    formulation: [
      "Predisposing: fifteen years of heavy drinking and poor diet.",
      "Precipitating: Wernicke's encephalopathy with delayed thiamine.",
      "Perpetuating: no insight, risk of relapse.",
      "Protective: a sister who visits, abstinence on the ward.",
      "Presenting: confabulation and no new memories.",
    ],
    plan: [
      "Share with the team: continued thiamine and nutrition are for the doctors; some recovery can occur over months.",
      "Memory aids: a diary, labels, a fixed routine; errorless learning.",
      "Family psychoeducation: confabulation is not lying; plan supervised living and abstinence.",
    ],
    errors: [
      "Calling the stories lies.",
      "Missing the link to the earlier Wernicke's episode.",
      "Discharging him home alone.",
    ],
  },
  {
    id: "cf-34",
    title: "My insides have rotted",
    patient: "Mrs Kamla Sinha, 63, homemaker",
    setting: "Psychiatry OPD, medical college, Patna",
    topic: "depression",
    level: 4,
    opening: [
      "Her son: 'For a month she has stopped eating and talking. Now she whispers her stomach has rotted and she is a great sinner.'",
      "Mrs Sinha, barely audible: 'Do not waste medicines on me. I am already dead inside.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Very slow; long pauses. Believes her intestines have rotted and she has committed a great sin by 'not keeping fasts properly'.",
        "Fixed belief; cannot be talked out of it. Mood low and unchanging. Clear consciousness.",
        "On direct questions: 'God should take me.' Has refused water since yesterday.",
      ] },
      { id: "fam", kind: "family", title: "Talk with her son", from: "Psychology intern", key: true, lines: [
        "'It started after my father's retirement and our move to Delhi failed. First she stopped cooking, then stopped eating.'",
        "'Twenty years ago she had a long sad spell after her mother died and got better with tablets.'",
        "'No strange behaviour before this. Never high or overactive.'",
      ] },
      { id: "nurse", kind: "nurse", title: "Triage notes", from: "OPD nurse", lines: [
        "Weight 38 kg, down 8 kg. Dry tongue, pulse 108, BP 96/60. Passed little urine today.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Urea and creatinine raised. Sodium high-normal. Thyroid normal. Calcium normal.",
      ] },
      { id: "scan", kind: "lab", title: "CT head", from: "Radiology", lines: [
        "Age-appropriate atrophy only.",
      ] },
      { id: "cog", kind: "scale", title: "Cognitive screen", from: "Psychology intern", lines: [
        "Could not complete due to slowness and refusal; oriented to place.",
      ] },
      { id: "rx", kind: "rx", title: "Old slip", from: "Twenty years ago", lines: [
        "'Tab. amitriptyline, increase slowly.' Recovered.",
      ] },
    ],
    options: [
      { id: "pmdd", label: "Depression with psychotic features", why: "Right. A severe depressive episode with slowing, guilt and nihilistic delusions that fit the mood (rotted insides, great sin), food and fluid refusal and suicidal wishes, with a past depressive episode, fits major depressive disorder, severe, with mood-congruent psychotic features. It is urgent." },
      { id: "scz", label: "Late-onset schizophrenia in old age", why: "Her delusions grew out of a severe low mood and are about guilt and decay. There is no earlier psychosis or other schizophrenia features." },
      { id: "dem", label: "Dementia with delusions of decay", why: "Onset over weeks with a severe mood picture and a past depression points to psychotic depression. Cognition should be retested once she recovers." },
      { id: "som", label: "Somatic symptom disorder of the gut", why: "She holds a fixed false belief, not worry about real symptoms." },
      { id: "del", label: "Delusional disorder, somatic type", why: "Delusional disorder has no major mood episode; here the delusions sit within severe depression." },
    ],
    answer: "pmdd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Believes her insides have rotted and she is a great sinner", why: "Mood-congruent nihilistic and guilt delusions." },
      { id: "c2", doc: "int", ok: true, text: "Very slow, low unchanging mood, clear consciousness", why: "Severe depression with psychomotor slowing, not delirium." },
      { id: "c3", doc: "fam", ok: true, text: "A long sad spell twenty years ago that recovered on tablets", why: "A past depressive episode." },
      { id: "c4", doc: "nurse", ok: true, text: "Down 8 kg, dry tongue, little urine", why: "Food and fluid refusal with physical danger." },
      { id: "c5", doc: "scan", ok: false, text: "Age-appropriate atrophy", why: "A common finding that does not separate the options." },
      { id: "c6", doc: "lab", ok: false, text: "Thyroid normal", why: "Rules out one cause; not diagnostic." },
      { id: "c7", doc: "cog", ok: false, text: "Could not complete the cognitive screen", why: "Expected with severe slowing; not diagnostic." },
    ],
    chain: [
      { doc: "Son", finding: "Onset over weeks after a family upheaval; past depression", meaning: "A severe recurrent depression." },
      { doc: "Interview", finding: "Nihilistic and guilt delusions, slowing, wish to die", meaning: "Psychotic features within the mood episode." },
      { doc: "Triage and blood tests", finding: "Dehydration and kidney strain", meaning: "Medical emergency from refusal." },
      { doc: "CT", finding: "No structural cause", meaning: "Supports a primary mood disorder." },
    ],
    risk: "Life-threatening: refusing fluids with kidney strain, plus a wish to die. Tell the psychiatrist and physician now; this usually needs admission, fluids and fast-acting treatment such as ECT with consent or the legal safeguards of the Mental Healthcare Act.",
    formulation: [
      "Predisposing: a past depressive episode.",
      "Precipitating: her husband's retirement and a failed move.",
      "Perpetuating: refusal of food and fluid, guilt delusions.",
      "Protective: a son who brought her early, a past good response.",
      "Presenting: 'my insides have rotted'.",
    ],
    plan: [
      "Raise at once: psychotic depression with dehydration and suicidal wishes.",
      "Support the family: explain that this is a treatable illness, and why fast treatment is needed.",
      "After recovery: relapse prevention, retest cognition, and therapy for the life changes.",
    ],
    errors: [
      "Calling nihilistic delusions dementia because of age.",
      "Missing dehydration as an emergency.",
      "Arguing with the delusions.",
    ],
  },
  {
    id: "cf-35",
    title: "The flat full of newspapers",
    patient: "Mr Ashok Mehta, 66, retired clerk",
    setting: "Community mental health team, Mumbai",
    topic: "ocd",
    level: 3,
    opening: [
      "Complaint from the housing society: 'Smell and fire risk from flat 402. The owner refuses entry.'",
      "His son: 'Papa keeps everything. He gets very upset if we throw anything.'",
    ],
    moves: 5,
    docs: [
      { id: "home", kind: "interview", title: "Home visit notes", from: "Psychology intern and social worker", key: true, lines: [
        "Paths through the flat are narrow; stacks of newspapers and plastic bags up to the ceiling; the stove is buried; he sleeps on a chair.",
        "Mr Mehta: 'These papers have important information. I will read them one day.' Distressed when the son touches a stack.",
      ] },
      { id: "fam", kind: "family", title: "Talk with his son", from: "Psychology intern", key: true, lines: [
        "'He has kept things for fifteen years. It got much worse after Mummy died eight years ago.'",
        "'He pays all his bills, goes to the temple daily, remembers every cricket score.'",
      ] },
      { id: "cog", kind: "scale", title: "Cognitive screen", from: "Psychology intern", lines: [
        "Normal for age and education.",
      ] },
      { id: "int", kind: "interview", title: "Interview: mental state", from: "Psychology intern", lines: [
        "Mood 'lonely since my wife went'. No intrusive unwanted thoughts or rituals; collecting feels right and comforting.",
        "No thoughts of suicide.",
      ] },
      { id: "society", kind: "police", title: "Society secretary's letter", from: "Housing society", lines: [
        "'Fire officer warns the exit is blocked. Neighbours report cockroaches.'",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "B12, thyroid normal. Mild anaemia.",
      ] },
      { id: "old", kind: "old-notes", title: "Office farewell card", from: "Found in a stack", lines: [
        "'To our most careful clerk, who never lost a file.'",
      ] },
    ],
    options: [
      { id: "hoard", label: "Hoarding disorder with poor insight", why: "Right. Long-standing difficulty discarding possessions because of a perceived need to save them, distress at discarding, clutter that blocks the use of rooms (stove, bed) and creates fire and hygiene risks, with normal cognition and no obsessions, fits hoarding disorder with poor insight." },
      { id: "ocd", label: "OCD with collecting and saving rituals", why: "He has no unwanted intrusive thoughts or rituals to reduce anxiety; saving feels comforting, not driven by obsessions." },
      { id: "dem", label: "Dementia with self-neglect", why: "His cognitive screen is normal and he manages his bills; the problem began fifteen years ago." },
      { id: "dep", label: "Depression with self-neglect", why: "He is lonely and grief should be addressed, but the core is difficulty discarding over many years." },
      { id: "coll", label: "Collecting as a normal hobby", why: "Collectors organise and display items; his clutter makes rooms unusable and causes distress and danger." },
    ],
    answer: "hoard",
    claims: [
      { id: "c1", doc: "home", ok: true, text: "The stove is buried and he sleeps on a chair", why: "Clutter that stops rooms being used as intended." },
      { id: "c2", doc: "home", ok: true, text: "Distressed when his son touches a stack", why: "Distress at discarding." },
      { id: "c3", doc: "fam", ok: true, text: "Has kept things for fifteen years", why: "Persistent difficulty discarding." },
      { id: "c4", doc: "int", ok: true, text: "No intrusive thoughts or rituals; collecting feels right", why: "Separates hoarding from OCD." },
      { id: "c5", doc: "lab", ok: false, text: "Mild anaemia", why: "Worth treating; not diagnostic." },
      { id: "c6", doc: "old", ok: false, text: "The most careful clerk", why: "A personality trait, not a criterion." },
      { id: "c7", doc: "cog", ok: true, text: "Normal cognitive screen", why: "Rules out dementia, a look-alike on the list." },
      { id: "c9", doc: "society", ok: false, text: "Neighbours report cockroaches", why: "A health risk to act on, but not a sign of one diagnosis." },
    ],
    chain: [
      { doc: "Home visit", finding: "Unusable rooms, distress at discarding", meaning: "Core hoarding features." },
      { doc: "Son", finding: "Fifteen years, worse after bereavement, otherwise managing", meaning: "Long course; function elsewhere intact." },
      { doc: "Interview and screen", finding: "No obsessions, normal cognition", meaning: "Not OCD, not dementia." },
      { doc: "Society letter", finding: "Blocked exit, pests", meaning: "Safety risk." },
    ],
    risk: "Fire with a blocked exit and a buried stove; falls on narrow paths; pests. Work with the son and the society on a safety plan first: clear exits and the stove area with his agreement.",
    formulation: [
      "Predisposing: a careful, saving personality.",
      "Precipitating: his wife's death eight years ago.",
      "Perpetuating: loneliness, comfort from saving, avoidance of decisions, society conflict.",
      "Protective: a caring son, daily temple visits, good cognition.",
      "Presenting: a complaint from the society.",
    ],
    plan: [
      "Safety first: agree with him to clear the exit and stove.",
      "CBT for hoarding at home: practise discarding small items, sorting, resisting new acquiring.",
      "Grief work for his wife's death; reduce loneliness.",
      "Advise against a sudden forced clear-out, which often makes things worse.",
    ],
    errors: [
      "A forced clear-out without his consent.",
      "Calling it OCD or dementia.",
      "Ignoring the fire risk.",
    ],
  },
];
