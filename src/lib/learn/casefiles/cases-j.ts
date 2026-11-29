/**
 * Case files, set J: behaviour in dementia, trauma in childhood and after
 * trafficking, pregnancy, an athlete, a school child, and four questions
 * for the court, the insurer, the surgeon and the neurologist. Original
 * teaching cases; names, places and details are invented. Server only.
 */
import type { CaseFile } from "./types";

export const CASES_J: CaseFile[] = [
  {
    id: "cf-51",
    title: "Angry at bath time",
    patient: "Mr Nanjundaiah, 78, retired agricultural officer",
    setting: "Geriatric psychiatry OPD, district hospital, Mysuru",
    topic: "neurocognitive",
    level: 4,
    opening: [
      "Family doctor's letter: 'New aggression and accusations for three months. Hits his wife. Query new psychosis. Please start an antipsychotic.'",
      "His wife, in Kannada: 'Avaru nanna mele kaLLi anta heLtaare. He says I steal his money.'",
    ],
    moves: 5,
    docs: [
      { id: "wife", kind: "family", title: "Talk with his wife", from: "Psychology intern", key: true, lines: [
        "'Four years ago he started asking the same thing again and again. Then he got lost coming back from the temple. For a year I have bathed and dressed him.'",
        "'For three months, around six in the evening, he says this is not his house and wants to go home. He hits out when I bathe him.'",
        "'He hides his money, cannot find it, then says I took it.'",
        "'Mornings he is calm and sweet. It is the same every day; he is never suddenly sleepy or muddled for a few days.' No falls, no shaking hands. He does not see things that are not there.",
      ] },
      { id: "old", kind: "old-notes", title: "Clinic file, two years ago", from: "Neurology OPD", key: true, lines: [
        "Thinking skills test 19 of 30. CT: shrinkage, most around the memory centres of both temples.",
        "Probable Alzheimer's dementia. Started donepezil.",
      ] },
      { id: "scale", kind: "scale", title: "Behaviour and thinking ratings", from: "Psychology intern", lines: [
        "Thinking skills test today: 14 of 30.",
        "Behaviour inventory: agitation, beliefs of theft, irritability, evening restlessness. No hallucinations.",
        "Carer strain scale: high.",
      ] },
      { id: "lab", kind: "lab", title: "Blood and urine tests", from: "Laboratory", lines: [
        "Urine routine normal. Sodium, sugar, thyroid, B12 normal. No fever.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", lines: [
        "Pleasant and alert at 10 am. Knows his name, not the month or the place.",
        "Recalls none of three words after five minutes. Smiles and talks about his farm years.",
      ] },
      { id: "home", kind: "nurse", title: "Home visit", from: "Community nurse", lines: [
        "Bath at 6 pm with cold water in a dark bathroom. Wife is alone with him; their son lives in Bengaluru.",
        "Two bruises on the wife's forearm.",
      ] },
      { id: "rx", kind: "rx", title: "Current tablets", from: "Prescription slip", lines: [
        "Donepezil 10 mg at night. Amlodipine 5 mg.",
      ] },
      { id: "past", kind: "old-notes", title: "Earlier life", from: "Son's email", lines: [
        "'Appa was a gentle man all his life. No illness of the mind before this. Never drank.'",
      ] },
    ],
    options: [
      { id: "bpsd", label: "Behavioural symptoms of his dementia", why: "Right. A slow four-year decline in memory and daily skills with a scan and test pattern of Alzheimer's dementia, now with evening agitation, beliefs that his wife steals money he has hidden, wanting to go home and hitting out at bath time, is behaviour change within the dementia. Tests show no delirium and he has no hallucinations or falls." },
      { id: "lop", label: "A new psychotic disorder in late life", why: "His theft beliefs come from forgetting where he hid his money, inside a known dementia; they are not a separate new illness." },
      { id: "del", label: "Delirium from a hidden infection", why: "Delirium comes suddenly and swings over hours or days. His wife says he is the same every day, and his urine and blood tests are normal." },
      { id: "dlb", label: "Lewy body dementia with delusions", why: "He has no hallucinations, no shaking or falls and no days of sudden muddle. His scan shows the Alzheimer's pattern." },
      { id: "dep", label: "Depression showing as irritable anger", why: "He smiles and talks happily about his farm in the morning; the anger comes at set times and tasks." },
    ],
    answer: "bpsd",
    claims: [
      { id: "c1", doc: "old", ok: true, text: "Alzheimer's pattern on the scan two years ago", why: "A known dementia underneath the new behaviour." },
      { id: "c2", doc: "wife", ok: true, text: "Hides money, cannot find it, says she took it", why: "A theft belief born of forgetting, typical of dementia." },
      { id: "c3", doc: "wife", ok: true, text: "Every evening around six, wants to go home", why: "Evening restlessness in dementia." },
      { id: "c4", doc: "scale", ok: true, text: "Test score fallen from 19 to 14 over two years", why: "A steady decline." },
      { id: "c5", doc: "lab", ok: true, text: "Normal urine and blood, no fever", why: "No sign of delirium." },
      { id: "c6", doc: "home", ok: false, text: "Two bruises on the wife's forearm", why: "A safety concern for her, not a sign of his diagnosis." },
      { id: "c7", doc: "rx", ok: false, text: "Takes amlodipine", why: "A BP tablet; not relevant to the diagnosis." },
      { id: "c8", doc: "past", ok: false, text: "Never drank", why: "Background only; it rules out one cause but does not point to the answer." },
    ],
    chain: [
      { doc: "Wife and clinic file", finding: "Four years of decline; Alzheimer's pattern on the scan", meaning: "A known dementia." },
      { doc: "Wife", finding: "Evening agitation, theft beliefs, hitting at bath time", meaning: "Behaviour change within the dementia." },
      { doc: "Tests and wife", finding: "Normal tests; same every day", meaning: "Not delirium." },
      { doc: "Home visit", finding: "Cold bath at 6 pm in a dark room", meaning: "A trigger that can be changed." },
    ],
    risk: "His wife has bruises and is alone with him; she is at risk at bath time and has high strain. He may walk out in the evening to 'go home'. Antipsychotics in dementia raise the risk of stroke and death, so non-drug steps come first.",
    formulation: [
      "Predisposing: Alzheimer's dementia for four years.",
      "Precipitating: further decline; a bath at 6 pm in cold water in a dark bathroom.",
      "Perpetuating: cold water, a dark bathroom, an exhausted carer alone, arguments about the money.",
      "Protective: a calm morning self, a loving wife, a son who stays in touch.",
      "Presenting: evening aggression and theft beliefs.",
    ],
    plan: [
      "Change the bath to the morning, with warm water and good light, one step at a time, and stop if he is upset.",
      "Do not argue about the money: one safe place for it, help him 'find' it, then change the subject.",
      "Raise the antipsychotic request with the psychiatrist, with the stroke and death risks and the non-drug plan; medicines are the psychiatrist's decision.",
      "Carer support for his wife: help at bath time, a respite plan, a call with the son, door safety for the evenings.",
    ],
    errors: [
      "Starting with an antipsychotic.",
      "Calling the theft beliefs a new psychosis.",
      "Not looking at when and where the anger happens.",
      "Missing the wife's bruises and strain.",
    ],
  },
  {
    id: "cf-52",
    title: "The boy who plays rooftops",
    patient: "Abhinav Thomas, 8, Class 3",
    setting: "Child guidance clinic, district hospital, Alappuzha",
    topic: "child",
    level: 3,
    opening: [
      "Class teacher's letter: 'Five months since the monsoon flood. Abhinav does not concentrate, falls asleep in class and cries if it rains. Query ADHD.'",
      "His mother, in Malayalam: 'Avan raathri urangunnilla. He wakes screaming that the water is coming.'",
    ],
    moves: 5,
    docs: [
      { id: "mom", kind: "family", title: "Talk with his mother", from: "Psychology intern", key: true, lines: [
        "'We were on the roof for two days. He saw his grandmother's body float past before the boat came.'",
        "'Since then he plays the same game: toy house, toy boat, water from a cup, again and again. He wakes screaming most nights.'",
        "'He will not go near the canal or the school boat. He jumps at the sound of rain or thunder and is angry quickly.'",
        "'He wet the bed again after the flood. Before, he was happy and attentive, top ten in class.'",
      ] },
      { id: "school", kind: "school", title: "Report cards", from: "Class teacher", key: true, lines: [
        "Class 2: 'Attentive, careful, among the top ten.'",
        "Class 3, after the flood: 'Daydreams, falls asleep, startles at noises, marks dropping.'",
      ] },
      { id: "int", kind: "interview", title: "Play interview", from: "Psychology intern", lines: [
        "Drew a house with water up to the roof and a small figure. 'That is ammachi.'",
        "Says pictures of the water come into his head 'even at school'. Feels 'it was my fault, I did not hold her hand'.",
        "Asked directly: no wish to hurt himself.",
      ] },
      { id: "scale", kind: "scale", title: "Child questionnaire", from: "Psychology intern", lines: [
        "Child stress symptom scale: high on reliving, avoidance and being on edge.",
        "Child depression scale: mild.",
      ] },
      { id: "camp", kind: "old-notes", title: "Relief camp note", from: "NGO volunteer", lines: [
        "Family in the camp for three weeks. Boy quiet, stayed close to his mother.",
        "House rebuilt; family moved back two months ago.",
      ] },
      { id: "paed", kind: "opd", title: "Paediatric card", from: "Paediatric OPD", lines: [
        "Normal milestones. No illnesses. Hearing and vision normal. Weight steady.",
      ] },
      { id: "dad", kind: "family", title: "Call with his father", from: "Psychology intern", lines: [
        "'He sleeps in our bed now. If his mother goes to the market he waits at the window.'",
      ] },
      { id: "tutor", kind: "school", title: "Tuition teacher's note", from: "Tuition teacher", lines: [
        "'Last year he sat for an hour easily. This year he stares out, but is fine on sunny days.'",
      ] },
    ],
    options: [
      { id: "ptsd", label: "Post-traumatic stress disorder", why: "Right. After seeing his grandmother's body in the flood he has repeated flood play, nightmares, pictures coming into his head, avoidance of the canal and boat, startle and anger, guilt and poor concentration, for five months. That is PTSD in a child. The change from a top student points away from ADHD." },
      { id: "adhd", label: "ADHD, combined presentation", why: "ADHD starts in early childhood. He was attentive and among the top ten before the flood; the change came after it." },
      { id: "sep", label: "Separation anxiety disorder", why: "He stays close to his parents, but this sits inside a wider picture of reliving, avoidance and startle that began with the flood." },
      { id: "adj", label: "Adjustment disorder after the move", why: "His reaction follows a life-threatening event and has the full set of reliving, avoidance and arousal; that is PTSD, not adjustment disorder." },
      { id: "dep", label: "Depressive disorder after the loss", why: "His mood score is mild. The picture is led by fear, reliving and avoidance, not by lasting sadness." },
    ],
    answer: "ptsd",
    claims: [
      { id: "c1", doc: "mom", ok: true, text: "Saw his grandmother's body in the flood water", why: "A life-threatening event and the sight of a death." },
      { id: "c2", doc: "mom", ok: true, text: "Plays the same flood game again and again", why: "Repeated play is how reliving shows in children." },
      { id: "c3", doc: "mom", ok: true, text: "Will not go near the canal or the school boat", why: "Avoidance of reminders." },
      { id: "c4", doc: "school", ok: true, text: "Attentive and top ten before the flood", why: "A clear change after the event, not a lifelong pattern." },
      { id: "c5", doc: "int", ok: true, text: "Guilt: 'I did not hold her hand'", why: "Negative thoughts and blame after the event." },
      { id: "c6", doc: "camp", ok: false, text: "Three weeks in the relief camp", why: "Part of the story; it does not decide the diagnosis." },
      { id: "c7", doc: "paed", ok: false, text: "Hearing and vision normal", why: "Rules out a cause of poor attention; does not point to the answer." },
      { id: "c8", doc: "dad", ok: false, text: "Sleeps in his parents' bed", why: "Clinging is common after trauma; on its own it suggests separation anxiety, not the answer." },
    ],
    chain: [
      { doc: "Mother", finding: "Two days on the roof; saw his grandmother's body", meaning: "A traumatic event." },
      { doc: "Mother and play interview", finding: "Repeated flood play, nightmares, intrusions, guilt", meaning: "Reliving and negative thoughts." },
      { doc: "Mother", finding: "Avoids the canal; startles at rain", meaning: "Avoidance and being on edge." },
      { doc: "Report cards", finding: "Top ten before, falling after", meaning: "A change after the event, not ADHD." },
    ],
    risk: "Low today: he says he has no wish to hurt himself. Guilt about his grandmother and broken sleep need watching. Untreated PTSD in childhood can harm schooling and later mental health.",
    formulation: [
      "Predisposing: age 8.",
      "Precipitating: the flood and the sight of her body.",
      "Perpetuating: rain and the canal every day, guilt, avoiding the school boat, broken sleep.",
      "Protective: caring parents, a rebuilt home, a good school record before the flood.",
      "Presenting: poor concentration, nightmares and fear of rain.",
    ],
    plan: [
      "Trauma-focused CBT for children with a parent in the sessions, in Malayalam.",
      "Explain to the parents and the teacher that this is a stress reaction, not ADHD; small steps back to the school boat.",
      "Work gently with his guilt about his grandmother's hand.",
      "Ask how his mother and father are coping; they lived through the flood too.",
    ],
    errors: [
      "Diagnosing ADHD from the teacher's letter alone.",
      "Not asking what he saw in the flood.",
      "Telling the family he will forget with time.",
    ],
  },
  {
    id: "cf-53",
    title: "Rescued a year ago",
    patient: "Ms Rupa Mondal, 19, shelter home resident",
    setting: "Psychology OPD linked to a shelter home, Kolkata",
    topic: "trauma",
    level: 5,
    opening: [
      "Shelter superintendent: 'Angry outbursts, cuts her arms, trusts no one. The visiting doctor wrote possible borderline personality. Please assess.'",
      "Rupa, in Bengali: 'Ami nongra. I am dirty inside. Nobody can change that.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "At 15 a neighbour took her to Pune for a 'job'; kept in a locked room for three years and sold for sex.",
        "Nightmares of the room; when a man raises his voice she is back there. Avoids the street where men stand and talk.",
        "Feels worthless and dirty; feels nothing for days, then rage, then shuts down. Cuts to 'come back' when she feels unreal.",
        "Asked directly: no thoughts of ending her life now.",
        "Cannot keep a friendship; expects betrayal. 'I know who I am. I want to be a nurse.' No fear of being left; she leaves first.",
      ] },
      { id: "mom", kind: "family", title: "Call with her mother", from: "Social worker", key: true, lines: [
        "'Before she was taken she was cheerful, did well in school, had friends. No cutting, no anger like this.'",
        "'In the village people say things about her. I want her home but I am scared for her.'",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire", from: "Psychology intern", lines: [
        "Trauma questionnaire: reliving, avoidance and sense of threat present; also problems with feelings, self-worth and relationships, all with impairment.",
      ] },
      { id: "police", kind: "police", title: "Case papers", from: "Anti human trafficking unit", lines: [
        "FIR for trafficking and sexual offences; POCSO sections added because she was 15.",
        "Trial in Pune; she is a witness. Next hearing in two months by video link.",
      ] },
      { id: "shelter", kind: "nurse", title: "Shelter notes", from: "Shelter counsellor", lines: [
        "Outbursts after men visit the office. Fresh cuts after the last court date.",
        "Helps younger girls with homework. Attends the nursing aide class.",
      ] },
      { id: "med", kind: "lab", title: "Medical record", from: "Shelter doctor", lines: [
        "HIV test negative. An infection treated after rescue. Cuts are shallow, on the forearms.",
      ] },
      { id: "old", kind: "old-notes", title: "School leaving record", from: "Village school", lines: [
        "Class 8 passed with first division. 'Regular, cheerful.'",
      ] },
      { id: "warden", kind: "work", title: "Nursing aide class report", from: "Course instructor", lines: [
        "'Quick learner. Leaves the room if a male trainer shouts.'",
      ] },
    ],
    options: [
      { id: "cptsd", label: "Complex post-traumatic stress disorder", why: "Right. Three years of captivity and sexual exploitation from age 15, followed by reliving, avoidance and a sense of threat, plus lasting problems with feelings, a deep sense of being worthless and dirty, and trouble trusting anyone, fit complex PTSD. The WHO classification, eleventh revision, names it; the American manual would call it PTSD. She was well and cheerful before." },
      { id: "bpd", label: "Borderline personality disorder with self-harm", why: "Borderline personality starts in adolescence as a lasting pattern, often with fear of abandonment and an unstable sense of self. She was cheerful before the trafficking, knows who she is and what she wants, and leaves first rather than fearing being left." },
      { id: "ptsd", label: "Post-traumatic stress disorder alone", why: "She has the core PTSD features, and the American manual would record PTSD. The WHO classification adds lasting problems with feelings, self-worth and relationships, which she has, and calls that complex PTSD." },
      { id: "dep", label: "Recurrent depression with self-harm", why: "She feels worthless, but the picture is led by reliving, threat and avoidance, and she has no history of separate depressive episodes." },
      { id: "did", label: "A dissociative identity disorder", why: "She feels unreal at times, but she has one stable sense of who she is and no other identities." },
    ],
    answer: "cptsd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Three years locked in and sold for sex from age 15", why: "Long, repeated trauma from which escape was not possible." },
      { id: "c2", doc: "int", ok: true, text: "Nightmares of the room; back there when a man shouts", why: "Reliving the trauma." },
      { id: "c3", doc: "int", ok: true, text: "Feels worthless and dirty; numb, then rage", why: "Problems with feelings and self-worth." },
      { id: "c4", doc: "scale", ok: true, text: "Questionnaire: PTSD features plus problems with feelings, self-worth and relationships", why: "Matches complex PTSD." },
      { id: "c5", doc: "mom", ok: true, text: "Cheerful, with friends, before she was taken", why: "The change came after the trauma, not as a lifelong pattern." },
      { id: "c6", doc: "med", ok: false, text: "HIV test negative", why: "Important for her health; not part of the diagnosis." },
      { id: "c7", doc: "shelter", ok: false, text: "Helps younger girls with homework", why: "A strength, not a criterion." },
      { id: "c8", doc: "police", ok: false, text: "Trial in Pune by video link", why: "A stress ahead; it does not decide the diagnosis." },
    ],
    chain: [
      { doc: "Interview", finding: "Three years of captivity and exploitation from 15", meaning: "Long, inescapable trauma." },
      { doc: "Interview and questionnaire", finding: "Reliving, avoidance, threat, plus problems with feelings, self-worth, relationships", meaning: "Complex PTSD." },
      { doc: "Mother and school record", finding: "Cheerful and doing well before", meaning: "Not a lifelong personality pattern." },
      { doc: "Shelter notes", finding: "Cuts after court dates", meaning: "Reminders drive the self-harm." },
    ],
    risk: "Moderate. She cuts to stop feeling unreal, with fresh cuts after the last court date, and the next hearing is in two months. Ask about suicide at every visit. Return to the village carries stigma and a risk of being trafficked again.",
    formulation: [
      "Predisposing: age 15 when taken; taken by a neighbour.",
      "Precipitating: three years of captivity and sexual exploitation.",
      "Perpetuating: court dates, men's raised voices, village stigma, belief that she is dirty.",
      "Protective: a mother who wants her, the nursing aide class, a clear goal, care for younger girls.",
      "Presenting: outbursts, cutting and mistrust.",
    ],
    plan: [
      "Phase-based therapy: first safety, grounding and skills for strong feelings and feeling unreal; then trauma-focused work when she is ready.",
      "A safety plan for cutting, especially around court dates, with the shelter counsellor.",
      "Court preparation with a support person and video link from the shelter; link with victim compensation through the district legal services authority.",
      "Work on shame and self-worth; plan her return to family only when she and the shelter judge it safe.",
    ],
    errors: [
      "Labelling her borderline personality without asking what came before the trafficking.",
      "Starting trauma processing before she has skills to stay safe.",
      "Ignoring court dates as triggers.",
    ],
  },
  {
    id: "cf-54",
    title: "Afraid of her own hands",
    patient: "Mrs Pallavi Jain, 29, chartered accountant, 24 weeks pregnant",
    setting: "Antenatal clinic with psychology liaison, private hospital, Indore",
    topic: "ocd",
    level: 4,
    opening: [
      "Obstetrician's note: 'First pregnancy. Crying in clinic. Says she has thoughts of hurting the baby. Query psychosis. Query risk to the baby.'",
      "Pallavi: 'I would never. But the picture comes and I feel sick. What kind of mother thinks this?'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Pictures of stabbing her belly or dropping the baby come many times a day; she is horrified by them and knows they come from her own mind.",
        "Has hidden all knives at home and asks her husband to cut vegetables. Will not hold her sister's baby.",
        "Asks her husband about 30 times a day, 'Am I a bad person?' Says a mantra to cancel each picture. Spends two hours a day searching online.",
        "No voices, no strange beliefs. Mood anxious, not low for most of the day.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Psychology intern", key: true, lines: [
        "Obsession and compulsion scale: 26, severe.",
        "Edinburgh questionnaire: 11. Self-harm item: never.",
      ] },
      { id: "hus", kind: "family", title: "Talk with her husband", from: "Psychology intern", lines: [
        "'In college she checked the gas and locks many times. A counsellor helped her then.'",
        "'She is gentle. She cried when our dog was sick.'",
      ] },
      { id: "old", kind: "old-notes", title: "College counselling record", from: "College counsellor", lines: [
        "Age 19: checking and doubts. Ten sessions of exposure and response prevention; much better.",
      ] },
      { id: "obs", kind: "opd", title: "Obstetric card", from: "Obstetrician", lines: [
        "Anomaly scan normal. BP and sugar normal. Folic acid and iron.",
      ] },
      { id: "fam", kind: "family", title: "Call with her mother", from: "Psychology intern", lines: [
        "'My sister washes her hands for hours. Pallavi is like her, a worrier.'",
      ] },
      { id: "work", kind: "work", title: "Office leave letter", from: "Audit firm", lines: [
        "'Asked to work from home; manager notes fewer hours billed this month.'",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Thyroid tests normal. Haemoglobin 11.2 g/dL.",
      ] },
    ],
    options: [
      { id: "ocd", label: "Perinatal OCD with harm intrusions", why: "Right. Unwanted pictures of harming the baby that horrify her and that she knows are her own, with hiding knives, avoiding babies, asking for reassurance, a cancelling mantra and two hours a day of searching, in a woman who had checking at 19, fit OCD in pregnancy. Such thoughts in OCD do not raise the risk of harm." },
      { id: "psy", label: "Psychosis with thoughts of harming the baby", why: "She has no voices or strange beliefs, and the thoughts feel alien and horrible to her. That is the opposite of psychosis." },
      { id: "dep", label: "Antenatal depression with harm thoughts", why: "Her mood is anxious, not low for most of the day, and her depression score of 11 needs watching but is below the usual level for probable depression, with no self-harm thoughts." },
      { id: "gad", label: "Generalised anxiety about the pregnancy", why: "Generalised anxiety is broad worry about many things. Hers is one kind of unwanted picture with rituals to undo it." },
      { id: "ill", label: "Health anxiety about the baby's growth", why: "Her scans are normal and her fear is of harming the baby, not of the baby being ill." },
    ],
    answer: "ocd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Horrified by the pictures and knows they are her own thoughts", why: "Unwanted intrusive thoughts with insight: obsessions." },
      { id: "c2", doc: "int", ok: true, text: "Hides knives and will not hold her sister's baby", why: "Avoidance driven by the obsession." },
      { id: "c3", doc: "int", ok: true, text: "Asks 'Am I a bad person?' 30 times a day and says a cancelling mantra", why: "Reassurance seeking and mental rituals: compulsions." },
      { id: "c4", doc: "scale", ok: true, text: "Obsession and compulsion score 26", why: "A score in the severe range for OCD." },
      { id: "c5", doc: "old", ok: true, text: "Checking at 19 helped by exposure therapy", why: "A past episode of the same illness." },
      { id: "c6", doc: "obs", ok: false, text: "Anomaly scan normal", why: "Good news, but it does not decide the diagnosis." },
      { id: "c7", doc: "work", ok: false, text: "Fewer hours billed this month", why: "Impairment, not a criterion." },
      { id: "c8", doc: "lab", ok: false, text: "Thyroid tests normal", why: "Rules out one cause only." },
    ],
    chain: [
      { doc: "Interview", finding: "Unwanted harm pictures she knows are her own and finds horrible", meaning: "Obsessions, not psychosis." },
      { doc: "Interview", finding: "Knife hiding, avoidance, reassurance, mantra", meaning: "Compulsions and avoidance." },
      { doc: "Rating scales", finding: "Score 26; depression score 11, no self-harm", meaning: "OCD leads; depression is not the main problem." },
      { doc: "College record", finding: "Checking at 19 helped by exposure therapy", meaning: "A recurrence, with a known good response." },
    ],
    risk: "Low risk of harm to the baby: the thoughts are unwanted and horrify her, she has no psychosis and no self-harm thoughts. The bigger risks are her distress, avoidance of the baby after birth, and harm from wrongly treating her as dangerous.",
    formulation: [
      "Predisposing: checking at 19; an aunt with washing rituals.",
      "Precipitating: first pregnancy and new responsibility.",
      "Perpetuating: reassurance from her husband, hiding knives, online searching, the mantra.",
      "Protective: a gentle, caring husband; a good past response to exposure therapy.",
      "Presenting: harm thoughts about the baby.",
    ],
    plan: [
      "Explain to Pallavi, her husband and the obstetrician that these are OCD thoughts, that they do not mean she will act on them, and that no separation or child protection step is needed.",
      "CBT with exposure and response prevention: slowly bring knives back, hold her sister's baby, cut down reassurance and the mantra.",
      "Coach her husband to answer reassurance requests kindly but briefly.",
      "If therapy is not enough, the psychiatrist and obstetrician will weigh medicines in pregnancy; that is their decision. Plan support for after the birth.",
    ],
    errors: [
      "Treating harm thoughts as a sign of danger and keeping her from the baby.",
      "Calling it psychosis without asking whether the thoughts feel alien.",
      "Giving endless reassurance in sessions.",
    ],
  },
  {
    id: "cf-55",
    title: "Lighter means faster",
    patient: "Mr Ankit Dahiya, 19, 1500 metre runner",
    setting: "Sports medicine OPD with psychology, state sports hostel, Rohtak",
    topic: "eating",
    level: 4,
    opening: [
      "Athletics coach: 'Times falling for three months. Fainted at practice yesterday. Eats very little. Says he must be lighter.'",
      "Ankit, in Haryanvi: 'Pet pe charbi hai. If I eat, I will be slow.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview", from: "Psychology intern", key: true, lines: [
        "Terrified of gaining weight. Sees fat on his stomach in the mirror, though others call him thin.",
        "Eats under 800 calories a day: boiled vegetables, black tea. No bingeing, no vomiting, no laxatives.",
        "Runs an extra 15 km alone at night after team training. 'I am fine. The doctors are worrying too much.'",
        "Wants to be thin and light, not bigger or more muscular.",
      ] },
      { id: "vit", kind: "nurse", title: "Clinic check", from: "Sports medicine nurse", key: true, lines: [
        "Height 178 cm, weight 51 kg; BMI 16.1. Was 63 kg eight months ago.",
        "Resting pulse 42. BP 88/56 lying, 78/50 standing, dizzy on standing. Cold hands.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests and ECG", from: "Laboratory", lines: [
        "Potassium 3.3. Phosphate low. Testosterone low. Thyroid normal. Coeliac test negative.",
        "ECG: slow heart rate 42; QTc 470 ms.",
      ] },
      { id: "coach", kind: "work", title: "Coach's letter", from: "Athletics coach", lines: [
        "'Best season last year. Since the junior selection miss he weighs himself before and after every session.'",
      ] },
      { id: "room", kind: "family", title: "Talk with his roommate", from: "Psychology intern", lines: [
        "'He hides his roti in a plastic bag. Weighs himself six times a day. Gets angry if the mess serves ghee.'",
      ] },
      { id: "dad", kind: "family", title: "Call with his father", from: "Psychology intern", lines: [
        "'At home he refused milk and ghee at Diwali. His brother is a wrestler; we always talk about weight in our house.'",
      ] },
      { id: "old", kind: "old-notes", title: "Hostel medical file", from: "Hostel doctor", lines: [
        "Last year: fit, weight 63 kg, pulse 54. No injuries.",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire", from: "Psychology intern", lines: [
        "Eating attitudes questionnaire: high on restraint, weight and shape concern.",
        "Depression questionnaire: 8, mild.",
      ] },
    ],
    options: [
      { id: "an", label: "Anorexia nervosa, restricting type", why: "Right. A BMI of 16.1 after losing 12 kg, intense fear of gaining weight, seeing fat that others do not, eating under 800 calories with extra secret running, and denying the danger, without bingeing or purging, fit anorexia nervosa, restricting type. It is not only about sport: the weight and shape fears drive it." },
      { id: "reds", label: "Low energy from training, no eating disorder", why: "Athletes can under-fuel without an eating disorder. He has an intense fear of weight gain, a distorted view of his body, hidden food and secret extra running; that is anorexia." },
      { id: "md", label: "Muscle dysmorphia with over-training", why: "Muscle dysmorphia is the belief of being too small and wanting more muscle. He wants to be thinner and lighter." },
      { id: "thy", label: "Weight loss from an overactive thyroid", why: "His thyroid tests are normal and his pulse is slow, not fast." },
      { id: "dep", label: "Depression with loss of appetite", why: "His mood score is mild, and he is not off food from low mood; he restricts it out of fear of weight gain." },
    ],
    answer: "an",
    claims: [
      { id: "c1", doc: "vit", ok: true, text: "BMI 16.1, down 12 kg in eight months", why: "Significantly low weight from restriction." },
      { id: "c2", doc: "int", ok: true, text: "Sees fat on his stomach though others call him thin", why: "A distorted view of his body." },
      { id: "c3", doc: "int", ok: true, text: "Terrified of gaining weight; under 800 calories a day", why: "Fear of weight gain with restriction." },
      { id: "c4", doc: "room", ok: true, text: "Hides roti; weighs himself six times a day", why: "Hidden restriction and checking." },
      { id: "c5", doc: "int", ok: true, text: "Says the doctors worry too much", why: "Not seeing how serious the low weight is." },
      { id: "c6", doc: "lab", ok: false, text: "Coeliac test negative", why: "Rules out one cause of weight loss only." },
      { id: "c7", doc: "dad", ok: false, text: "His brother is a wrestler", why: "Weight talk at home is a background factor, not a criterion." },
      { id: "c8", doc: "old", ok: false, text: "Pulse 54 last year", why: "A normal athlete's pulse then; the change matters, not this number." },
    ],
    chain: [
      { doc: "Clinic check", finding: "BMI 16.1, pulse 42, BP drops on standing", meaning: "Dangerous low weight." },
      { doc: "Interview", finding: "Fear of weight gain, sees fat, under 800 calories, secret running", meaning: "Anorexia, restricting type." },
      { doc: "Roommate", finding: "Hides food, weighs himself often", meaning: "Hidden restriction." },
      { doc: "Blood tests and ECG", finding: "Low potassium and phosphate, QTc 470", meaning: "Medical risk now." },
    ],
    risk: "A medical emergency. He fainted, his pulse is 42, his BP falls on standing, his QTc is 470 and his potassium and phosphate are low. Feeding him again can cause dangerous shifts in the blood salts. Tell the sports doctor now; he should not train and needs medical admission.",
    formulation: [
      "Predisposing: a sport that rewards lightness; weight talk at home.",
      "Precipitating: missing the junior selection.",
      "Perpetuating: weighing before and after sessions, secret running, denial of danger.",
      "Protective: a coach and roommate who noticed; a family who cares.",
      "Presenting: falling times and a faint at practice.",
    ],
    plan: [
      "Tell the sports doctor now; stop training. Medical admission, careful refeeding and checks of potassium and phosphate are the doctors' decisions.",
      "Explain to Ankit, the coach and his father that this is anorexia, which men get too, and that it is treatable.",
      "Once medically safe: eating disorder therapy with a dietitian, and family work on weight talk.",
      "A return-to-sport plan agreed with the doctor, tied to weight and heart checks.",
    ],
    errors: [
      "Thinking men or athletes do not get anorexia.",
      "Calling a pulse of 42 normal for a runner when he faints and his BP falls.",
      "Letting him keep training while weight is restored.",
    ],
  },
  {
    id: "cf-56",
    title: "Letters that jump",
    patient: "Vedant Pawar, 9, Class 4, Marathi medium school",
    setting: "Child development clinic, civil hospital, Nashik",
    topic: "neurodevelopmental",
    level: 4,
    opening: [
      "School counsellor: 'Does not finish written work, very poor at reading and writing, disturbs the class. Please assess.'",
      "Vedant, in Marathi: 'Akshare udya martat. And I cannot sit, my legs want to run.'",
    ],
    moves: 5,
    docs: [
      { id: "test", kind: "scale", title: "Psychological testing", from: "Clinical psychologist", key: true, lines: [
        "Intelligence test for Indian children: IQ 102, average.",
        "Learning disability battery: reading and writing at Class 2 level; maths at Class 4 level.",
        "Mixes up similar letters and leaves out vowel signs in Marathi. Reads slowly, guessing words from the first letter.",
      ] },
      { id: "rate", kind: "scale", title: "Parent and teacher ratings", from: "Psychology intern", key: true, lines: [
        "Parent rating: high on inattention and on hyperactivity and impulsivity.",
        "Teacher rating: high on both as well, including in maths and drawing periods.",
      ] },
      { id: "mom", kind: "family", title: "Talk with his mother", from: "Psychology intern", lines: [
        "'From age four he could not sit for a meal. At weddings he runs everywhere, climbs on things.'",
        "'Loses his bottle and pencil box every week. Blurts out answers before the question is finished.'",
        "'His father also could not read well and left school in Class 7.'",
      ] },
      { id: "tutor", kind: "school", title: "Tuition class note", from: "Tuition teacher", lines: [
        "Group of four children. One year of daily reading help; small gains.",
        "'Even in maths, which he is good at, he gets up five or six times in half an hour.'",
      ] },
      { id: "school", kind: "school", title: "School report", from: "Class teacher", lines: [
        "'Good in mental maths and cricket. Shouts out answers, leaves his seat, forgets homework.'",
        "'Copies from the board with many mistakes.'",
      ] },
      { id: "eye", kind: "lab", title: "Eye and hearing check", from: "School health team", lines: [
        "Vision 6/6 both eyes. Hearing normal both ears.",
      ] },
      { id: "dev", kind: "old-notes", title: "Paediatric card", from: "Paediatric OPD", lines: [
        "Normal birth. Walked at 13 months, talked on time. No fits. No head injury.",
      ] },
      { id: "int", kind: "interview", title: "Interview with Vedant", from: "Psychology intern", lines: [
        "Fidgets, gets up twice, talks fast about cricket. Says he feels 'stupid' in Marathi class.",
      ] },
    ],
    options: [
      { id: "both", label: "ADHD with a specific learning disorder", why: "Right. Average IQ with reading and writing two years behind despite a year of help, and maths at class level, is a specific learning disorder in reading and writing. Inattention, hyperactivity and impulsivity since age four, at home, at school and in a small tuition group, even in maths which he is good at, is ADHD as well. Both are present." },
      { id: "sld", label: "Learning disorder alone, restless from failing", why: "Restlessness from failing would show in reading lessons. He has been overactive since age four, at weddings and meals, and even in maths." },
      { id: "adhd", label: "ADHD alone, reading lag from poor attention", why: "Attention problems do not explain reading and writing two years behind with typical letter errors while maths is at class level, after a year of daily help." },
      { id: "bif", label: "Borderline intellectual functioning", why: "His IQ is 102, in the average range, so his ability is not the cause." },
      { id: "vis", label: "A vision problem not yet found", why: "His vision is 6/6 in both eyes and hearing is normal." },
    ],
    answer: "both",
    claims: [
      { id: "c1", doc: "test", ok: true, text: "IQ 102 with reading and writing at Class 2 level", why: "A specific gap in reading and writing despite average ability." },
      { id: "c2", doc: "tutor", ok: true, text: "A year of daily reading help with small gains", why: "The lag continues despite good teaching." },
      { id: "c3", doc: "mom", ok: true, text: "Could not sit for meals from age four", why: "Hyperactivity starting in early childhood." },
      { id: "c4", doc: "rate", ok: true, text: "Parent and teacher both rate high on both areas", why: "ADHD signs in more than one setting." },
      { id: "c5", doc: "tutor", ok: true, text: "Gets up five or six times even in maths", why: "Restless even when the task is easy for him." },
      { id: "c6", doc: "mom", ok: false, text: "His father left school in Class 7", why: "Family loading, not a criterion." },
      { id: "c7", doc: "eye", ok: false, text: "Vision 6/6 both eyes", why: "Rules out a cause; does not point to the answer." },
      { id: "c8", doc: "school", ok: false, text: "Good in cricket", why: "A strength, not a criterion." },
    ],
    chain: [
      { doc: "Psychological testing", finding: "Average IQ, reading and writing two years behind, maths at level", meaning: "A specific learning disorder." },
      { doc: "Tuition note", finding: "A year of help with small gains", meaning: "Not just missed teaching." },
      { doc: "Mother and ratings", finding: "Overactive and impulsive since four, at home and school", meaning: "ADHD as well." },
      { doc: "Eye and hearing check", finding: "Normal", meaning: "No sensory cause." },
    ],
    risk: "Low physical risk. He already calls himself 'stupid'; without help, both problems raise the risk of low self-worth, school failure and dropping out, as happened with his father. Impulsivity raises the risk of accidents.",
    formulation: [
      "Predisposing: a father who struggled to read; early hyperactivity.",
      "Precipitating: no single event; the hyperactivity has been there since age four.",
      "Perpetuating: feeling 'stupid' in Marathi class, no adjustments yet.",
      "Protective: average IQ, good at maths and cricket, a mother who seeks help.",
      "Presenting: poor reading and writing and a restless child.",
    ],
    plan: [
      "Explain both conditions to the parents and the school in Marathi, and that he is not lazy or stupid.",
      "SLD is a listed disability under the RPwD Act: a certificate from the medical board can give him extra time, a reader or a writer in exams. ADHD is not listed, so ask the school for adjustments for it separately.",
      "Structured reading help using sounds and letters, short tasks, a seat near the teacher, movement breaks.",
      "Parent training for behaviour; refer to the paediatrician or psychiatrist to consider ADHD medicine, which is their decision.",
    ],
    errors: [
      "Stopping at one diagnosis when both are present.",
      "Calling reading problems laziness.",
      "Saying ADHD gets the same disability certificate as SLD.",
    ],
  },
  {
    id: "cf-57",
    title: "Ready for court?",
    patient: "Mr Somra Oraon, 38, farm labourer, undertrial prisoner",
    setting: "Forensic psychiatry ward, state psychiatric hospital, Ranchi",
    topic: "forensic",
    level: 5,
    opening: [
      "Court order: 'Report whether the accused can understand the proceedings and make his defence.' He is charged with hitting a neighbour with a stick eight months ago.",
      "Somra, in Sadri: 'Jab hum bimaar rahi, awaaz bolat rahe ki uu daain hai.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Fitness interview", from: "Clinical psychologist", key: true, lines: [
        "Knows he is charged with hitting his neighbour Phulmani and that she was badly hurt.",
        "Explains the judge decides, the lawyer helps him, the public prosecutor speaks against him. Knows the difference between saying guilty and not guilty, and that jail is a possible result.",
        "Gives the same account each time: 'Voices told me she was a witch who was killing my goats.' Now says, 'Maybe it was my illness.'",
        "Sits and follows a 40 minute talk. Asks sensible questions about the next date.",
      ] },
      { id: "ward", kind: "nurse", title: "Ward notes, last six weeks", from: "Ward nurses", key: true, lines: [
        "Calm, eats, sleeps, takes his tablets. Joins occupational therapy. No talking to himself seen.",
        "Rating scale for psychotic symptoms: severe on admission, mild now.",
        "Diagnosis: schizophrenia.",
      ] },
      { id: "jail", kind: "old-notes", title: "Jail hospital notes", from: "Jail medical officer", lines: [
        "At arrest: talking to the wall, refusing food, saying the neighbour bewitched him. Could not say why he was in jail.",
        "Started on an antipsychotic. Shifted here three months ago.",
      ] },
      { id: "law", kind: "work", title: "Legal aid lawyer's letter", from: "Legal aid lawyer", lines: [
        "'Four months ago he could not discuss the case. Last week he told me his version clearly and named two people who saw it.'",
      ] },
      { id: "bro", kind: "family", title: "Talk with his brother", from: "Social worker", lines: [
        "'He began talking to himself two years before this. We took him to the ojha, never a hospital.'",
        "'He farms, keeps money for the family, knows the market prices. He never went to school.'",
      ] },
      { id: "scale", kind: "scale", title: "Thinking skills screen", from: "Clinical psychologist", lines: [
        "Screen adapted for no schooling: within normal range.",
      ] },
      { id: "police", kind: "police", title: "Charge sheet", from: "Police station", lines: [
        "Accused hit the victim with a stick near the goat shed. Two witnesses.",
      ] },
      { id: "rx", kind: "rx", title: "Treatment chart", from: "Ward psychiatrist", lines: [
        "Risperidone daily. Takes it without fuss.",
      ] },
    ],
    options: [
      { id: "fit", label: "Fit to stand trial at present", why: "Right. Fitness is about now: he knows the charge, the roles of judge, lawyer and prosecutor, the pleas and possible results, gives a steady account and can instruct his lawyer, who confirms this. His schizophrenia is much better on treatment. Having a mental illness does not by itself make a person unfit." },
      { id: "unfit", label: "Unfit because he has schizophrenia", why: "The question is his present ability to follow the case and instruct his lawyer, which he can do now. A diagnosis alone does not make him unfit." },
      { id: "nr", label: "Not responsible for the act, so no trial", why: "Whether his illness at the time of the act means he is not responsible is a separate question for the trial court. It does not decide whether he can take part in the trial now." },
      { id: "id", label: "Unfit from an intellectual disability", why: "He farms, handles money and market prices, and his thinking screen adapted for no schooling is normal." },
      { id: "mal", label: "Feigning illness to avoid the trial", why: "His illness was seen in jail, began two years before the act, and improved steadily on treatment. His account has been the same each time." },
    ],
    answer: "fit",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Knows the roles of judge, lawyer and prosecutor and the pleas", why: "Understands the proceedings." },
      { id: "c2", doc: "law", ok: true, text: "Gave his lawyer his version and named two witnesses", why: "Can instruct his lawyer." },
      { id: "c3", doc: "int", ok: true, text: "Follows a 40 minute talk and asks about the next date", why: "Can take part in a hearing." },
      { id: "c4", doc: "ward", ok: true, text: "Rating fallen from severe to mild; calm for six weeks", why: "His illness has improved enough." },
      { id: "c5", doc: "jail", ok: false, text: "Could not say why he was in jail at arrest", why: "Shows he was unfit then; fitness is about now." },
      { id: "c6", doc: "bro", ok: false, text: "Never went to school", why: "Lack of schooling does not make a person unfit." },
      { id: "c7", doc: "police", ok: false, text: "Two witnesses to the act", why: "Evidence for the trial, not for fitness." },
    ],
    chain: [
      { doc: "Jail hospital notes", finding: "Psychotic and could not say why he was in jail", meaning: "Unfit at arrest." },
      { doc: "Ward notes", finding: "Calm, rating down from severe to mild", meaning: "Much better on treatment." },
      { doc: "Fitness interview", finding: "Knows the charge, roles, pleas, results; steady account", meaning: "Understands the proceedings now." },
      { doc: "Lawyer's letter", finding: "Can give his version and name witnesses", meaning: "Can make his defence: fit." },
    ],
    risk: "If he stops his tablets in jail he may relapse and become unfit again, and the voices about the neighbour may return. The victim is his neighbour. Suicide risk can rise during a trial; ask about it.",
    formulation: [
      "Predisposing: untreated psychosis for two years before the act.",
      "Precipitating: voices saying the neighbour was a witch killing his goats.",
      "Perpetuating: visits to the ojha instead of a hospital.",
      "Protective: good response to risperidone, takes it without fuss, a brother who is involved, a legal aid lawyer.",
      "Presenting: court asks whether he can follow the trial.",
    ],
    plan: [
      "Report to the court in plain words that, in your opinion, he is now able to understand the proceedings and make his defence, with the facts that show it; the court decides.",
      "Note that his mental state at the time of the act is a separate question the court may ask about, and that the jail notes describe his state at arrest, which may help with that question.",
      "Recommend he continue risperidone in jail with regular review, and short breaks and simple language in court.",
      "Psychoeducation for his brother on treatment, not ojha visits, after release.",
    ],
    errors: [
      "Saying a person with schizophrenia is unfit by default.",
      "Mixing up fitness to stand trial with responsibility at the time of the act.",
      "Basing the opinion on the jail notes from eight months ago.",
    ],
  },
  {
    id: "cf-58",
    title: "Does not know his own wife",
    patient: "Mr Harpreet Gill, 42, transport business owner",
    setting: "Independent assessment for an insurance claim, private clinic, Amritsar",
    topic: "forensic",
    level: 5,
    opening: [
      "Insurer's letter: 'Claim for permanent total disability after a car accident six months ago: severe loss of memory and thinking. Independent assessment please.' He was told the report goes to the insurer and is not treatment.",
      "Harpreet, in Punjabi: 'Mainu kuch yaad nahi. I do not even know who this lady is.' He points to his wife.",
    ],
    moves: 5,
    docs: [
      { id: "valid", kind: "scale", title: "Effort and testing", from: "Clinical psychologist", key: true, lines: [
        "Two-choice picture recognition test of effort: 14 of 50 on the second trial, well below guessing.",
        "Fifteen item memory test: recalled 5 of 15; a score under 9 is a common sign of poor effort.",
        "Recognises fewer words than he freely recalls, a pattern that does not happen with real memory loss.",
      ] },
      { id: "cas", kind: "old-notes", title: "Casualty record", from: "Accident and emergency", key: true, lines: [
        "Rear-ended at low speed. Fully awake, no loss of consciousness, remembered the crash. Walked out after four hours.",
        "CT head normal. Neck strain.",
      ] },
      { id: "wait", kind: "nurse", title: "Waiting room notes", from: "Clinic receptionist", lines: [
        "Read a Punjabi newspaper; sent messages on his phone; told the receptionist his parking slip number and mobile number from memory.",
        "Called his wife by name when she went to the counter.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", lines: [
        "Says he does not know his birthday or his wife's name. Answers 2 plus 2 as 5 and says there are 10 days in a week.",
        "Describes the accident in detail, including the colour of the other car.",
        "Low and worried about money; denies thoughts of suicide.",
      ] },
      { id: "neuro", kind: "opd", title: "Neurologist's report", from: "Neurology OPD", lines: [
        "Four months after the accident: normal exam; MRI brain normal.",
      ] },
      { id: "work", kind: "work", title: "Policy papers", from: "Insurance company", lines: [
        "Claim filed two months after the accident. Policy taken eight months before it.",
        "Business loan of 60 lakh; two missed payments since last year.",
      ] },
      { id: "bro", kind: "family", title: "Talk with his brother", from: "Psychology intern", lines: [
        "'He still files the GST for the trucks on his phone. Business has been bad since last year.'",
      ] },
      { id: "head", kind: "old-notes", title: "Family doctor's note", from: "Family doctor", lines: [
        "Headaches and neck pain for two months after the accident, now better. No past mental illness.",
      ] },
    ],
    options: [
      { id: "mal", label: "Feigned memory loss for the claim", why: "Right. Test scores worse than guessing, a recognition pattern that real memory loss does not produce, not knowing his wife's name while calling her by name in the waiting room, approximate wrong answers to easy sums, a mild accident with a normal CT and MRI, and a large claim with business debts, together point to feigning for money. Report the facts and leave the legal conclusion to others." },
      { id: "pcs", label: "Post-concussion memory problems", why: "He never lost consciousness, remembered the crash, and has normal scans. Post-concussion problems are milder and do not produce scores worse than guessing." },
      { id: "da", label: "Dissociative amnesia after the crash", why: "Dissociative amnesia is a loss of personal memories, usually of a stressful event. He remembers the crash in detail, and that illness does not produce scores worse than guessing." },
      { id: "fd", label: "Factitious disorder for attention", why: "In factitious disorder the aim is to be seen as sick, without an obvious outside reward. Here there is a large insurance claim and business debt." },
      { id: "dep", label: "Depression with poor concentration", why: "He is low about money and needs that addressed, but depression does not make a man forget his wife's name or score worse than guessing." },
    ],
    answer: "mal",
    claims: [
      { id: "c1", doc: "valid", ok: true, text: "14 of 50 on a two-choice test, worse than guessing", why: "Scoring below chance means he knew the answers and chose the wrong ones." },
      { id: "c2", doc: "wait", ok: true, text: "Called his wife by name in the waiting room", why: "Contradicts the claim that he does not know her." },
      { id: "c3", doc: "cas", ok: true, text: "No loss of consciousness and a normal CT", why: "A mild injury that cannot explain such severe loss." },
      { id: "c4", doc: "work", ok: true, text: "A large claim with business loan arrears", why: "A clear outside reward." },
      { id: "c5", doc: "bro", ok: true, text: "Still files the GST on his phone", why: "Daily skills that contradict the claimed loss." },
      { id: "c6", doc: "head", ok: false, text: "Headaches for two months, now better", why: "Common after neck strain; does not show feigning." },
      { id: "c7", doc: "int", ok: false, text: "Low and worried about money", why: "Real distress that needs care; it does not decide the question." },
      { id: "c8", doc: "cas", ok: false, text: "Neck strain at casualty", why: "A minor injury; not a sign of feigning." },
    ],
    chain: [
      { doc: "Casualty record", finding: "Low-speed crash, no loss of consciousness, normal CT", meaning: "A mild injury." },
      { doc: "Effort and testing", finding: "Scores worse than guessing; an impossible pattern", meaning: "The test results are not a valid picture of his ability." },
      { doc: "Waiting room notes and brother", finding: "Uses his phone, recalls numbers, calls his wife by name, files GST", meaning: "Real-life skills that do not match the claim." },
      { doc: "Policy papers", finding: "Large claim, business loan arrears", meaning: "An outside reward." },
    ],
    risk: "Low risk of self-harm today; he is low and worried about money and denies suicidal thoughts, but debt is a strain, so ask again. A careless report could wrong a man with a real illness or reward a false claim, so stick to the facts.",
    formulation: [
      "Predisposing: business losses since last year.",
      "Precipitating: a minor car accident.",
      "Perpetuating: a large policy, loan arrears, the claim process.",
      "Protective: a brother who is honest about his skills; no past mental illness.",
      "Presenting: claimed severe memory loss.",
    ],
    plan: [
      "Report the test results, the waiting room observations, the casualty and scan findings and the claim facts plainly. Say the test results are not a valid measure of his ability; avoid insults.",
      "State the limits: feigning is a judgement from the pattern of evidence, and the insurer and court decide the claim.",
      "Since this is not treatment, suggest he see his own doctor for his low mood and worry about money.",
    ],
    errors: [
      "Deciding without effort tests.",
      "Calling him a liar in the report instead of describing the evidence.",
      "Ignoring the mild accident and normal scans.",
      "Forgetting to tell him the report goes to the insurer.",
    ],
  },
  {
    id: "cf-59",
    title: "No to the operation",
    patient: "Mr Ramasamy Pandian, 74, retired handloom weaver",
    setting: "Surgical ward with psychiatry liaison, government hospital, Madurai",
    topic: "forensic",
    level: 5,
    opening: [
      "Surgeon's note: 'Dry gangrene of the right foot. Advised below-knee amputation. Refuses. Son says he is confused. Please assess capacity.'",
      "Ramasamy, in Tamil: 'Kaal illama naan vaazha maatten. I know what can happen.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview about the decision", from: "Clinical psychologist", key: true, lines: [
        "In his own words: 'The foot is black and dead. The poison can spread. Without the operation I may die in some weeks. With it I live, but on one leg.'",
        "Weighs it: 'My friend lived three years in a chair after his leg was cut and begged to die. I want to walk to my temple till the end. I accept dying.'",
        "Asked about other choices: wants dressings, pain relief and antibiotics. Says he may change his mind if the pain becomes too much.",
        "Repeats the information back correctly after being told it once.",
        "Asked directly: no wish to end his life. 'I want to live the days I have on my own feet.'",
      ] },
      { id: "nurse", kind: "nurse", title: "Ward notes, three days", from: "Staff nurse", key: true, lines: [
        "Same answer to the surgeon on three days, with the same reasons.",
        "Alert, oriented, eats well. Confusion check negative each evening. No fever; pulse and BP steady.",
      ] },
      { id: "scale", kind: "scale", title: "Screening tests", from: "Clinical psychologist", lines: [
        "Tamil thinking skills test: 22 of 30, with five years of schooling. Lost marks on recall and drawing.",
        "Depression questionnaire: 6, minimal.",
      ] },
      { id: "son", kind: "family", title: "Talk with his son", from: "Psychology intern", lines: [
        "'He forgets names now. He is confused. We are the family; we will sign for the operation.'",
        "'Appa was always stubborn. For years he refused insulin, then he agreed himself.'",
      ] },
      { id: "surg", kind: "opd", title: "Surgeon's plan", from: "Surgical unit", lines: [
        "Dry gangrene, no spreading infection now. Amputation advised; toe removal will not heal with this blood flow.",
        "Without surgery, infection may set in later and be life threatening.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Sugar high. Sodium normal. White cells normal. Kidney tests mildly raised.",
      ] },
      { id: "old", kind: "old-notes", title: "Diabetes clinic file", from: "Medicine OPD", lines: [
        "Diabetes for 20 years. Refused insulin for five years, started it himself three years ago after discussion.",
      ] },
      { id: "grand", kind: "family", title: "Granddaughter's visit", from: "Ward nurse", lines: [
        "'He laughs with her, asks about her college exams.'",
      ] },
    ],
    options: [
      { id: "cap", label: "Has capacity to refuse this surgery", why: "Right. Capacity is judged for one decision at a time: he understands the facts, repeats them back, sees what can happen including death, weighs them against his own values, and states the same choice for three days. He is not delirious or depressed. In Indian law an adult who has capacity may refuse treatment, even treatment that could save his life, and a choice others think unwise does not by itself mean he lacks capacity." },
      { id: "lowmem", label: "Lacks capacity: low thinking test score", why: "A score of 22 with mild recall problems does not decide capacity. He understood and repeated the facts about this decision." },
      { id: "del", label: "Lacks capacity: delirium from infection", why: "His confusion check is negative every evening, he is alert and oriented, and there is no fever or spreading infection." },
      { id: "dep", label: "Refusal driven by a depressive illness", why: "His depression score is minimal, he eats well, laughs with his granddaughter and asks about her exams. His reasons come from long-held values." },
      { id: "fam", label: "His son should decide as next of kin", why: "An adult with capacity decides for himself. The family's wish does not override his choice." },
    ],
    answer: "cap",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Explains the facts and that he may die without surgery", why: "He understands the information and sees the consequences." },
      { id: "c2", doc: "int", ok: true, text: "Weighs it against his friend's life in a chair and walking to his temple", why: "He uses the information to reach a choice based on his values." },
      { id: "c3", doc: "nurse", ok: true, text: "The same choice and reasons on three days", why: "A steady decision, not a passing reaction." },
      { id: "c4", doc: "nurse", ok: true, text: "Confusion check negative, alert and oriented", why: "No delirium clouding his judgement." },
      { id: "c5", doc: "scale", ok: true, text: "Depression score 6", why: "His refusal is not driven by depression." },
      { id: "c6", doc: "scale", ok: false, text: "Thinking test 22 of 30", why: "A general score does not decide capacity for one decision." },
      { id: "c7", doc: "son", ok: false, text: "Son says he forgets names", why: "Forgetting names does not mean he cannot make this decision." },
      { id: "c8", doc: "lab", ok: false, text: "Sugar high", why: "Needs treatment but does not affect his capacity here." },
    ],
    chain: [
      { doc: "Interview", finding: "Understands, repeats and weighs the facts", meaning: "The parts of capacity for this decision." },
      { doc: "Ward notes", finding: "Same choice for three days; confusion check negative", meaning: "Steady, and no delirium." },
      { doc: "Screen and granddaughter", finding: "Minimal depression; enjoys family", meaning: "Not a depressive refusal." },
      { doc: "Diabetes file and son", finding: "Long history of making his own health choices", meaning: "The choice fits his values." },
    ],
    risk: "Without surgery, infection may set in and be life threatening. If he becomes feverish or confused, his capacity must be checked again. The son's pressure may distress him; ensure he is not pushed into signing.",
    formulation: [
      "Predisposing: 20 years of diabetes; a friend who suffered after an amputation.",
      "Precipitating: dry gangrene and the advice to amputate.",
      "Perpetuating: fear of life in a chair; family conflict over the choice.",
      "Protective: clear reasoning about this decision, a loving granddaughter, a history of changing his mind after discussion.",
      "Presenting: refusal of amputation.",
    ],
    plan: [
      "Report to the surgeon that he has capacity for this decision, with the reasons. The treating doctor makes the final judgement and records it.",
      "His refusal stands: continue dressings, pain relief, antibiotics and sugar control as he wishes.",
      "Explain to the son that the family cannot sign for an adult who has capacity; offer a family meeting.",
      "Keep the door open: he says he may change his mind; recheck capacity if he becomes feverish or confused.",
    ],
    errors: [
      "Deciding capacity from the test score alone.",
      "Letting the family sign for an adult with capacity.",
      "Calling an unwise choice a lack of capacity.",
    ],
  },
  {
    id: "cf-60",
    title: "The leg that drags",
    patient: "Ms Kiran Negi, 31, government school teacher",
    setting: "Neurology and psychology liaison clinic, medical college, Dehradun",
    topic: "somatic",
    level: 4,
    opening: [
      "Neurologist's referral: 'Left leg weakness for six weeks after a minor scooter fall. Positive signs on exam, normal scans. Please see jointly.'",
      "Kiran, in Hindi: 'Mera pair kaam nahi karta. My father had a stroke. Is this the same?'",
    ],
    moves: 5,
    docs: [
      { id: "neuro", kind: "opd", title: "Neurology exam", from: "Neurologist", key: true, lines: [
        "Left hip extension weak when tested directly, but strong when she lifts the right leg against resistance.",
        "Give-way weakness: the leg is strong for a moment, then suddenly gives.",
        "Drags the left leg behind her with the foot turned out, not swinging it round.",
        "Reflexes equal; plantar responses normal; tone normal; no sensory level.",
      ] },
      { id: "scan", kind: "lab", title: "Scans and nerve tests", from: "Radiology and neurophysiology", key: true, lines: [
        "MRI brain and whole spine normal. Nerve conduction normal.",
        "B12, thyroid and CPK normal.",
      ] },
      { id: "int", kind: "interview", title: "Interview", from: "Clinical psychologist", lines: [
        "Fell from her scooter on a wet road six weeks ago; knee bruised. Leg felt heavy next day and got worse.",
        "Very frightened it is a stroke like her father's. Checks her face in the mirror for drooping.",
        "Had panic attacks after her father's stroke two years ago. Wants to get back to her class.",
      ] },
      { id: "nurse", kind: "nurse", title: "Ward observation", from: "Staff nurse", lines: [
        "While chatting, moved the left leg normally to pull up the blanket. Drags it again when she walks to the toilet.",
      ] },
      { id: "hus", kind: "family", title: "Talk with her husband", from: "Psychology intern", lines: [
        "'Some relatives say she is faking for leave. She cries when she hears that.'",
        "'She cannot go to the toilet alone at night.'",
      ] },
      { id: "work", kind: "work", title: "School letter", from: "Headmaster", lines: [
        "'An excellent teacher, due for promotion. We want her back.'",
      ] },
      { id: "old", kind: "old-notes", title: "Past file", from: "Family doctor", lines: [
        "Migraine since her teens. Irritable bowel for three years. Father had a stroke at 60.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Clinical psychologist", lines: [
        "Health worry scale: high. Anxiety questionnaire: moderate. Depression questionnaire: mild.",
      ] },
    ],
    options: [
      { id: "fnd", label: "Functional weakness of the left leg", why: "Right. The diagnosis rests on positive signs, not only on normal scans: hip extension that returns when she lifts the other leg, give-way weakness, a dragging gait and normal movement when her attention is elsewhere, with normal reflexes, MRI and nerve tests. A physical trigger, fear of stroke and past panic fit a functional disorder. She is not faking." },
      { id: "stroke", label: "A small stroke missed on the scan", why: "A stroke usually causes reflex changes and an abnormal plantar response, and would show on MRI. Her strength returns on Hoover's test, which a stroke would not allow." },
      { id: "ms", label: "Multiple sclerosis, first attack", why: "Her brain and whole spine MRI are normal and her reflexes are normal." },
      { id: "mal", label: "Faking weakness for leave from work", why: "Inconsistency is part of a functional disorder, not proof of faking. She wants to return, is due for promotion, and is distressed by the claim." },
      { id: "ill", label: "Health anxiety about a stroke", why: "She has high health worry, which needs treatment, but health anxiety does not cause a dragging leg with positive signs of functional weakness." },
    ],
    answer: "fnd",
    claims: [
      { id: "c1", doc: "neuro", ok: true, text: "Hip extension strong when she lifts the other leg", why: "A positive sign of functional weakness." },
      { id: "c2", doc: "neuro", ok: true, text: "Give-way weakness and a dragging gait", why: "Further positive signs." },
      { id: "c3", doc: "nurse", ok: true, text: "Moved the leg normally while chatting", why: "Normal movement when attention is elsewhere." },
      { id: "c4", doc: "scan", ok: true, text: "Normal MRI of brain and spine and nerve tests", why: "No structural cause, supporting the positive signs." },
      { id: "c5", doc: "int", ok: true, text: "Began after a minor fall, with fear of stroke", why: "A physical trigger and fear, common in functional disorders." },
      { id: "c6", doc: "hus", ok: false, text: "Relatives say she is faking", why: "Their view; inconsistency is not faking." },
      { id: "c7", doc: "old", ok: false, text: "Father had a stroke at 60", why: "Explains her fear but is not a sign of her diagnosis." },
      { id: "c8", doc: "work", ok: false, text: "Due for promotion", why: "Shows she has no reason to avoid work; not a criterion." },
    ],
    chain: [
      { doc: "Neurology exam", finding: "Hip extension returns; give-way; dragging gait; normal reflexes", meaning: "Positive signs of functional weakness." },
      { doc: "Scans and nerve tests", finding: "All normal", meaning: "No stroke, MS or nerve damage." },
      { doc: "Ward observation", finding: "Normal movement while chatting", meaning: "The pathway works; control is disrupted." },
      { doc: "Interview", finding: "A minor fall, fear of stroke, past panic", meaning: "Triggers and keepers of the symptom." },
    ],
    risk: "Low medical risk now. She cannot reach the toilet alone at night and could fall. Being told she is faking may worsen her distress. Her health worry and mood need watching.",
    formulation: [
      "Predisposing: migraine and irritable bowel; panic after her father's stroke.",
      "Precipitating: a minor scooter fall with a bruised knee.",
      "Perpetuating: fear of stroke, checking her face for drooping, relatives calling her a fake.",
      "Protective: a supportive husband and school, a job she loves.",
      "Presenting: a dragging left leg.",
    ],
    plan: [
      "Explain the diagnosis with the neurologist: name it, show her the Hoover sign, say it is real, common and can improve.",
      "Physiotherapy designed for functional weakness, with walking practice.",
      "CBT-informed therapy for fear of stroke, checking and panic; explain to the family that she is not faking.",
      "A step-by-step return to her school, agreed with the headmaster.",
    ],
    errors: [
      "Calling it a diagnosis of exclusion when there are positive signs.",
      "Telling her or her family it is 'all in the mind' or faking.",
      "Ordering more scans to reassure her.",
    ],
  },
];
