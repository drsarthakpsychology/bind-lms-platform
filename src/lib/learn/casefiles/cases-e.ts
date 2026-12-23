/**
 * Case files, set E: anxiety, eating and body worries. Original teaching
 * cases; names, places and details are invented. Server only.
 */
import type { CaseFile } from "./types";

export const CASES_E: CaseFile[] = [
  {
    id: "cf-21",
    title: "Heart attack at 29",
    patient: "Mr Rohit Bansal, 29, sales executive",
    setting: "Psychiatry OPD, private hospital, Gurugram",
    topic: "anxiety",
    level: 2,
    opening: [
      "Referral from cardiology: 'Four casualty visits with chest pain and palpitations. ECG, echo and treadmill test normal. Please see.'",
      "Rohit: 'Doctor, I know my heart is weak. One day it will stop on the metro.'",
    ],
    moves: 5,
    docs: [
      { id: "opd", kind: "opd", title: "OPD case sheet", from: "Junior resident", key: true, lines: [
        "Six months of sudden surges of fear: pounding heart, breathlessness, tingling hands, sure he is dying. Each peaks within about ten minutes.",
        "Some come in crowded places, some at home watching TV, 'out of nowhere'.",
        "Since then: takes cabs instead of the metro, avoids malls and long queues, sits near the door in meetings.",
        "Checks his pulse many times a day; carries a pulse oximeter.",
      ] },
      { id: "lab", kind: "lab", title: "Cardiology and blood tests", from: "Cardiology", lines: [
        "ECG, echocardiogram and treadmill test: normal. Thyroid normal. Blood sugar normal.",
      ] },
      { id: "fam", kind: "family", title: "Call with his wife", from: "Psychology intern", key: true, lines: [
        "'His uncle died of a heart attack at 52, just before this started. Rohit was the one who took him to hospital.'",
        "'He drinks four or five coffees a day at work.'",
        "'He has stopped coming to my parents' house because it is two hours by road.'",
      ] },
      { id: "int", kind: "interview", title: "Interview: mental state and substances", from: "Psychology intern", lines: [
        "Mood 'worried, not sad'. Enjoys cricket and his daughter. No thoughts of suicide.",
        "No alcohol, no cannabis, no energy drinks. Occasional cigarette.",
      ] },
      { id: "rx", kind: "rx", title: "Slip from a general physician", from: "Last month", lines: [
        "'Tab. alprazolam 0.25 mg when needed.' He takes it before every metro-free cab ride 'just in case'.",
      ] },
      { id: "work", kind: "work", title: "HR email", from: "Shared by Rohit", lines: [
        "'Your targets have dipped; you declined two client visits in Noida this quarter.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scale results", from: "Psychology intern", lines: [
        "Panic severity: moderate to severe. Agoraphobic avoidance: moderate. Depression screen: mild.",
      ] },
    ],
    options: [
      { id: "pd", label: "Panic disorder with agoraphobic avoidance", why: "Right. Recurrent unexpected panic attacks peaking within minutes, months of fear of another attack and of heart disease, and avoidance of the metro, malls and queues, with normal heart tests, fit panic disorder with agoraphobia." },
      { id: "card", label: "Undiagnosed heart rhythm disease, missed so far", why: "Four normal ECGs, an echo and a treadmill test make heart disease very unlikely. Red flags should still be checked, but the pattern is panic." },
      { id: "gad", label: "Generalised anxiety disorder, worry type", why: "GAD is steady worry about many areas. His anxiety comes as sudden attacks with fear of the next one." },
      { id: "ill", label: "Illness anxiety disorder about his heart", why: "Fear of heart disease is part of the picture, but it follows the attacks. Panic disorder explains the attacks and the avoidance." },
      { id: "caff", label: "Anxiety caused only by caffeine", why: "Four or five coffees can worsen symptoms and should be cut, but attacks at rest out of nowhere and the avoidance pattern are panic disorder." },
    ],
    answer: "pd",
    claims: [
      { id: "c1", doc: "opd", ok: true, text: "Surges of fear that peak within about ten minutes, some out of nowhere", why: "Unexpected panic attacks." },
      { id: "c2", doc: "opd", ok: true, text: "Takes cabs instead of the metro and avoids malls and queues", why: "Agoraphobic avoidance of places where escape feels hard." },
      { id: "c3", doc: "lab", ok: true, text: "ECG, echo and treadmill test all normal", why: "Rules out the cardiac explanation he fears." },
      { id: "c4", doc: "fam", ok: true, text: "Began after he took his uncle to hospital with a heart attack", why: "A frightening trigger that shaped the feared outcome." },
      { id: "c5", doc: "int", ok: false, text: "Occasional cigarette", why: "Not relevant to the diagnosis." },
      { id: "c6", doc: "work", ok: false, text: "Targets have dipped", why: "A consequence, not a criterion." },
      { id: "c7", doc: "scale", ok: false, text: "Mild depression screen", why: "Worth tracking; does not make the diagnosis." },
    ],
    chain: [
      { doc: "OPD case sheet", finding: "Recurrent sudden attacks, some unexpected, with fear of dying", meaning: "Panic attacks." },
      { doc: "OPD case sheet", finding: "Avoids the metro, malls, queues; pulse checking", meaning: "Agoraphobic avoidance and safety behaviours." },
      { doc: "Cardiology", finding: "Normal heart tests", meaning: "The body is not failing; the alarm is." },
      { doc: "Wife", finding: "Uncle's heart attack just before onset; heavy coffee", meaning: "Trigger and a maintaining factor." },
    ],
    risk: "No suicidal thoughts. Main risks are growing avoidance, job loss and reliance on alprazolam before every journey. Raise the alprazolam use with the psychiatrist.",
    formulation: [
      "Predisposing: a family history of heart disease that makes body sensations feel dangerous.",
      "Precipitating: taking his uncle to hospital with a fatal heart attack.",
      "Perpetuating: pulse checking, the oximeter, avoidance, alprazolam 'just in case', heavy coffee.",
      "Protective: a supportive wife, insight that tests are normal, a job he values.",
      "Presenting: casualty visits with chest pain and avoidance of the metro.",
    ],
    plan: [
      "Explain the panic cycle with his own example, and why normal tests matter.",
      "CBT for panic: interoceptive exposure (for example raising the heart rate on purpose), dropping safety behaviours, then graded return to the metro.",
      "Cut caffeine gradually; share the alprazolam pattern with the psychiatrist.",
    ],
    errors: [
      "Ordering yet more heart tests without explaining panic.",
      "Missing the avoidance, which keeps the disorder going.",
      "Telling him it is 'only stress' without a plan.",
    ],
  },
  {
    id: "cf-22",
    title: "The engineer who never speaks up",
    patient: "Ms Farzana Sheikh, 27, junior engineer",
    setting: "Psychology OPD, teaching hospital, Pune",
    topic: "anxiety",
    level: 3,
    opening: [
      "Self-referral after being passed over for promotion: 'My manager says I never speak in meetings.'",
      "Farzana, looking at the floor: 'I know what to say. My voice just disappears.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview: what happens in meetings", from: "Psychology intern", key: true, lines: [
        "Face goes hot and red, voice shakes, mind goes blank. Sure everyone thinks she is stupid.",
        "Rehearses sentences for hours; avoids the canteen and phone calls; eats lunch at her desk.",
        "Fine with her family. Has close friends and feels equal to other people when nobody is judging her. Wants more friends.",
        "Has felt this way since school, when she was laughed at for her accent in Class 6.",
      ] },
      { id: "work", kind: "work", title: "Manager's appraisal", from: "Shared by Farzana", key: true, lines: [
        "'Technically one of the strongest juniors. Avoids presenting her own work; colleagues present it.'",
      ] },
      { id: "fam", kind: "family", title: "Call with her sister", from: "Psychology intern, with consent", lines: [
        "'At home she is funny and loud. At weddings she hides in the kitchen.'",
        "'She takes a glass of wine before office parties now.'",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire scores", from: "Psychology intern", lines: [
        "Social anxiety: high, mainly fear of being judged and of showing anxiety. Depression: mild. No panic attacks outside social situations.",
      ] },
      { id: "old", kind: "old-notes", title: "School diary, Class 8", from: "Kept by her mother", lines: [
        "'Excellent written work. Does not answer orally even when she knows.'",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Thyroid and haemoglobin normal.",
      ] },
      { id: "rx", kind: "rx", title: "Previous slip", from: "Family doctor", lines: [
        "'Tab. propranolol 10 mg before presentations.' Used twice; 'my hands stopped shaking but my mind still went blank'.",
      ] },
    ],
    options: [
      { id: "sad", label: "Social anxiety disorder of long standing", why: "Right. Marked fear of being judged in social and performance situations, with blushing and a shaking voice, avoidance and safety behaviours like rehearsing, since adolescence, causing clear harm at work, fit social anxiety disorder." },
      { id: "avpd", label: "Avoidant personality disorder, lifelong pattern", why: "Avoidant personality overlaps, with pervasive feelings of inadequacy across life. Her fear is focused on judgement in social situations and she is confident with family; social anxiety disorder is the better first diagnosis." },
      { id: "asd", label: "Autism with social difficulties", why: "She understands social cues well, is funny at home, and her problem is fear of judgement, not differences in communication." },
      { id: "pd", label: "Panic disorder with avoidance", why: "She has no unexpected attacks; her anxiety comes only in social situations." },
      { id: "dep", label: "Depression with social withdrawal", why: "Her mood is only mildly low and the withdrawal comes from fear of judgement, not loss of interest." },
    ],
    answer: "sad",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Blushing, a shaking voice and certainty that others think she is stupid", why: "Fear of negative evaluation with visible anxiety." },
      { id: "c2", doc: "int", ok: true, text: "Rehearses sentences and avoids the canteen and phone calls", why: "Safety behaviours and avoidance that maintain it." },
      { id: "c3", doc: "work", ok: true, text: "Colleagues present her work because she avoids it", why: "Clear impairment at work." },
      { id: "c4", doc: "old", ok: true, text: "Did not answer orally in Class 8 despite excellent written work", why: "Long-standing pattern from adolescence." },
      { id: "c5", doc: "lab", ok: false, text: "Thyroid normal", why: "Rules out one cause; not diagnostic." },
      { id: "c6", doc: "rx", ok: false, text: "Propranolol stopped the shaking", why: "Treats a symptom; not evidence for the diagnosis." },
      { id: "c7", doc: "scale", ok: false, text: "Mild depression score", why: "Common alongside; not the core." },
    ],
    chain: [
      { doc: "Interview", finding: "Fear of being judged, blushing, blanking, rehearsing, avoidance", meaning: "Core social anxiety and its safety behaviours." },
      { doc: "Sister", finding: "Loud at home, hides at weddings, wine before parties", meaning: "Fear is situational; alcohol is becoming a coping tool." },
      { doc: "Work appraisal", finding: "Others present her work", meaning: "Impairment." },
      { doc: "School diary", finding: "Silent orally since adolescence", meaning: "Long duration." },
    ],
    risk: "No suicidal thoughts. Watch the wine before parties, as alcohol is a common way people with social anxiety cope. Ask about mood again if the promotion setback deepens it.",
    formulation: [
      "Predisposing: a shy temperament; being laughed at for her accent in Class 6.",
      "Precipitating: a promotion that needs presenting.",
      "Perpetuating: rehearsing, avoidance, self-focused attention, wine before parties.",
      "Protective: strong skills, a close sister and friend, she sought help herself.",
      "Presenting: passed over for promotion for 'never speaking up'.",
    ],
    plan: [
      "CBT for social anxiety: shift attention outward, drop safety behaviours, behavioural experiments in meetings.",
      "Video feedback: how she actually looks when anxious, which is usually far less than she fears.",
      "Ask about alcohol use and set a plan.",
    ],
    errors: [
      "Calling it shyness and offering only reassurance.",
      "Relying on propranolol alone.",
      "Missing alcohol as a coping strategy.",
    ],
  },
  {
    id: "cf-23",
    title: "Teeth and potassium",
    patient: "Ms Rhea D'Souza, 21, hotel management student",
    setting: "General medicine OPD and psychology liaison, Mangaluru",
    topic: "eating",
    level: 4,
    opening: [
      "Referral from the physician: 'Low potassium twice, palpitations. Dentist reports enamel erosion. Normal weight. ? Eating disorder.'",
      "Rhea: 'I eat normally. I just have a weak stomach.'",
    ],
    moves: 5,
    docs: [
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", key: true, lines: [
        "Potassium low (3.0). Bicarbonate raised. Amylase mildly raised. Haemoglobin normal. Thyroid normal.",
      ] },
      { id: "nurse", kind: "nurse", title: "OPD nurse notes", from: "OPD nurse", lines: [
        "BMI 22.4. Pulse 96, occasional irregular beat. Calluses on the back of the right hand. Swollen cheeks near the jaw.",
      ] },
      { id: "int", kind: "interview", title: "Interview, alone, after reassurance", from: "Psychology intern", key: true, lines: [
        "Three or four times a week, eats a large amount very fast, often a family pack of biscuits and two packets of chips, feeling she cannot stop.",
        "Then makes herself vomit, sometimes takes laxatives. Has done this for about two years.",
        "Her worth 'depends on how my stomach looks'. Weighs herself several times a day.",
        "Asked about self-harm: 'Sometimes I wish I would not wake up after a binge.' No plan.",
      ] },
      { id: "fam", kind: "family", title: "Call with her roommate", from: "Psychology intern, with consent", lines: [
        "'Food disappears from the hostel kitchen. She goes to the bathroom right after dinner and runs the tap.'",
      ] },
      { id: "dent", kind: "old-notes", title: "Dentist's letter", from: "Dental college", lines: [
        "'Erosion of the inner surfaces of the upper front teeth, typical of acid exposure.'",
      ] },
      { id: "rx", kind: "rx", title: "Chemist bills found in her bag", from: "Shared by Rhea", lines: [
        "Laxative tablets, large packs, bought weekly.",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire scores", from: "Psychology intern", lines: [
        "High on binge and compensatory items and on shape and weight concern. Restriction items moderate.",
      ] },
    ],
    options: [
      { id: "bn", label: "Bulimia nervosa with vomiting and laxatives", why: "Right. Recurrent binges with loss of control, regular vomiting and laxative use, self-worth driven by shape, at a normal weight, for about two years, with low potassium, raised bicarbonate, swollen salivary glands, knuckle calluses and dental erosion, fit bulimia nervosa." },
      { id: "an", label: "Anorexia nervosa, binge-purge type", why: "Anorexia needs a significantly low body weight. Her BMI is 22.4, so bulimia is the diagnosis." },
      { id: "bed", label: "Binge eating disorder, no purging", why: "Binge eating disorder has no regular compensatory behaviour. She vomits and uses laxatives." },
      { id: "gi", label: "A stomach disorder causing repeated vomiting", why: "Self-induced vomiting after binges, calluses and laxative buying point to an eating disorder, not a gut disease." },
      { id: "dep", label: "Depression with overeating at night", why: "Mood matters and risk must be assessed, but binge and purge cycles driven by shape concern are bulimia." },
    ],
    answer: "bn",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Large amounts eaten fast with loss of control, then vomiting", why: "Binges with compensatory behaviour." },
      { id: "c2", doc: "lab", ok: true, text: "Low potassium with raised bicarbonate", why: "The blood picture of repeated vomiting." },
      { id: "c3", doc: "nurse", ok: true, text: "Calluses on the back of the hand and swollen cheeks", why: "Physical signs of self-induced vomiting." },
      { id: "c4", doc: "int", ok: true, text: "Her worth depends on how her stomach looks", why: "Self-evaluation driven by shape and weight." },
      { id: "c5", doc: "nurse", ok: true, text: "BMI 22.4", why: "Rules out anorexia, a look-alike on the list." },
      { id: "c6", doc: "lab", ok: false, text: "Thyroid normal", why: "This does not point to one diagnosis over another." },
      { id: "c7", doc: "scale", ok: false, text: "Moderate restriction items", why: "Restriction is common between binges; it does not decide." },
      { id: "c9", doc: "fam", ok: false, text: "Food disappears from the hostel kitchen", why: "Hearsay that could be anyone; her own account and the signs carry the case." },
    ],
    chain: [
      { doc: "Interview", finding: "Binges with loss of control, vomiting, laxatives, shape-driven worth", meaning: "Core bulimia nervosa." },
      { doc: "Blood tests", finding: "Low potassium, raised bicarbonate", meaning: "Medical danger from purging." },
      { doc: "Nurse and dentist", finding: "Calluses, swollen glands, enamel erosion", meaning: "Physical evidence of vomiting." },
      { doc: "Nurse", finding: "BMI 22.4", meaning: "Normal weight: not anorexia." },
    ],
    risk: "Medical: low potassium with an irregular pulse can cause dangerous heart rhythms. Raise it with the physician and psychiatrist today. A passive wish not to wake after binges: safety plan and follow up.",
    formulation: [
      "Predisposing: shape and weight valued highly in her course and peer group.",
      "Precipitating: strict dieting before a college event two years ago.",
      "Perpetuating: dieting leading to binges, purging that brings relief, secrecy, laxatives.",
      "Protective: a roommate who noticed, a physician and dentist who referred, she is still studying.",
      "Presenting: low potassium and dental erosion at a normal weight.",
    ],
    plan: [
      "Share the potassium, pulse and passive death wish with the physician and psychiatrist today.",
      "CBT for eating disorders: regular eating three meals and snacks, breaking the diet-binge-purge cycle, work on shape concern.",
      "Explain that laxatives do not remove calories but do harm; plan to taper with medical advice.",
      "Dental advice: rinse with water, do not brush straight after vomiting.",
    ],
    errors: [
      "Ruling out an eating disorder because her weight is normal.",
      "Missing the potassium as an emergency.",
      "Confronting her in front of her roommate.",
    ],
  },
  {
    id: "cf-24",
    title: "Pain that runs the house",
    patient: "Mrs Kamla Yadav, 48, homemaker",
    setting: "Pain clinic and psychology liaison, tertiary hospital, Raipur",
    topic: "somatic",
    level: 4,
    opening: [
      "Referral from the pain clinic: 'Low back pain for six years. MRI shows mild disc bulge only. Twelve doctors seen. Please assess.'",
      "Mrs Yadav: 'Nobody believes me. It is real pain.'",
    ],
    moves: 5,
    docs: [
      { id: "opd", kind: "opd", title: "Specialist clinic notes", from: "Treating physician", lines: [
        "Real, persistent low back pain since a fall from the stairs six years ago. MRI: mild disc bulge, no nerve compression.",
        "Has tried physiotherapy twice, stopped after a week each time 'because it hurt more'.",
      ] },
      { id: "int", kind: "interview", title: "Interview: thoughts and behaviour", from: "Psychology intern", key: true, lines: [
        "Thinks about the pain most of the day; sure it means her spine is 'breaking'.",
        "Lies down most of the day; has stopped cooking, visiting her mother and going to the temple.",
        "Spends money on new doctors and scans every few months.",
        "Mood low, sleep poor. On direct questions: no thoughts of suicide.",
      ] },
      { id: "fam", kind: "family", title: "Call with her husband", from: "Psychology intern", key: true, lines: [
        "'Our whole life revolves around her pain. The children do the cooking. I take leave for every doctor.'",
        "'When her mother calls, the pain is less. When I shout about money, it is worse.'",
      ] },
      { id: "rx", kind: "rx", title: "Bag of prescriptions", from: "Brought by her husband", lines: [
        "Many painkillers over the years, including tramadol now taken daily, and two vitamin injections a month.",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Inflammatory markers, vitamin D, calcium and blood counts normal.",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire scores", from: "Psychology intern", lines: [
        "High pain catastrophising. Depression: moderate. Health anxiety about serious disease: low.",
      ] },
      { id: "old", kind: "old-notes", title: "Physiotherapist's note", from: "Two years ago", lines: [
        "'Good range of movement when distracted. Fearful of bending.'",
      ] },
    ],
    options: [
      { id: "ssd", label: "Somatic symptom disorder with predominant pain", why: "Right. A real, distressing pain with excessive thoughts (her spine is breaking), high anxiety about it, and time and energy devoted to it (bed rest, many doctors), lasting years, fit somatic symptom disorder. It does not mean the pain is imagined." },
      { id: "ill", label: "Illness anxiety disorder about her spine and back", why: "Illness anxiety is fear of a disease with few or no symptoms. She has a real, persistent symptom that drives her worry and behaviour." },
      { id: "fnd", label: "Functional neurological disorder", why: "FND involves altered movement or sensation, not chronic pain with catastrophic thinking." },
      { id: "fact", label: "Factitious disorder for attention", why: "Nothing suggests deliberate faking. The pain is genuine; the response to it is the problem." },
      { id: "dep", label: "Depression presenting with pain", why: "She is moderately low and that needs care, but the core is years of pain-focused thoughts and behaviour." },
    ],
    answer: "ssd",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Thinks about the pain most of the day and is sure her spine is breaking", why: "Excessive, persistent thoughts about the seriousness of the symptom." },
      { id: "c2", doc: "int", ok: true, text: "Lies down most of the day and visits new doctors every few months", why: "Excessive time and energy devoted to the symptom." },
      { id: "c3", doc: "fam", ok: true, text: "The whole family's life revolves around her pain", why: "Shows the level of impairment and how the family accommodates it." },
      { id: "c4", doc: "scale", ok: true, text: "High pain catastrophising", why: "A measured core feature." },
      { id: "c5", doc: "lab", ok: false, text: "Inflammatory markers normal", why: "Reduces some medical worries but does not make the diagnosis; the diagnosis rests on thoughts and behaviour." },
      { id: "c6", doc: "rx", ok: false, text: "Vitamin injections twice a month", why: "Shows treatment seeking but is not diagnostic." },
      { id: "c7", doc: "opd", ok: false, text: "MRI shows a mild disc bulge", why: "Common at her age and does not explain or rule out the diagnosis." },
    ],
    chain: [
      { doc: "Pain clinic", finding: "Real pain after a fall; little on MRI", meaning: "A genuine symptom without a clear structural cause." },
      { doc: "Interview", finding: "Catastrophic thoughts, bed rest, many doctors", meaning: "Excessive response to the symptom." },
      { doc: "Husband", finding: "Family organised around the pain; stress makes it worse", meaning: "Impairment and maintaining factors." },
      { doc: "Physiotherapist", finding: "Moves well when distracted; fearful of bending", meaning: "Fear-avoidance keeps disability going." },
    ],
    risk: "Daily tramadol carries dependence and seizure risk, especially with any antidepressant. Raise it with the psychiatrist. Moderate depression: ask about suicide at each visit.",
    formulation: [
      "Predisposing: low support for her own needs in a busy household.",
      "Precipitating: a fall six years ago.",
      "Perpetuating: fear-avoidance, bed rest, doctor shopping, daily tramadol, family accommodation.",
      "Protective: a husband who still comes, a mother she loves, willingness to attend.",
      "Presenting: six years of pain and twelve doctors.",
    ],
    plan: [
      "Validate the pain as real; explain how fear and rest keep it going.",
      "CBT for chronic pain with graded activity and pacing, alongside physiotherapy.",
      "One named doctor for her care to stop the cycle of new tests.",
      "Raise daily tramadol and the moderate depression with the psychiatrist.",
    ],
    errors: [
      "Telling her the pain is 'all in the mind'.",
      "Ordering more scans.",
      "Missing the tramadol and the depression.",
    ],
  },
  {
    id: "cf-25",
    title: "Weakness before the wedding",
    patient: "Mr Suresh Pal, 23, mobile repair shop owner",
    setting: "Psychiatry OPD, district hospital, Varanasi",
    topic: "somatic",
    level: 3,
    opening: [
      "Self-referred after seeing three 'sex specialists' in the old city: 'My strength is going out with my urine.'",
      "His elder brother: 'His marriage is fixed for next Kartik. He says he is not fit.'",
    ],
    moves: 5,
    docs: [
      { id: "int", kind: "interview", title: "Interview, alone", from: "Psychology intern", key: true, lines: [
        "Sure he passes 'dhat' (semen) in his urine; sees a white discharge after straining.",
        "Feels weak, tired, poor memory, 'my face has lost its shine'. Blames masturbation in his teens.",
        "Worries he will fail as a husband. Sleep poor, appetite low, feels hopeless some days.",
        "No thoughts of suicide on direct questions.",
      ] },
      { id: "rx", kind: "rx", title: "Bills from the clinics", from: "Brought by Suresh", key: true, lines: [
        "Three clinics: 'Shakti' capsules, a powder, and an oil. Over 20,000 rupees in six months.",
      ] },
      { id: "lab", kind: "lab", title: "Urine and blood tests", from: "Laboratory", lines: [
        "Urine routine: normal; no sperm seen on microscopy. Blood sugar, thyroid and haemoglobin normal.",
      ] },
      { id: "fam", kind: "family", title: "Talk with his brother", from: "Psychology intern", lines: [
        "'He was cheerful last year. Since the marriage talk he is quiet and keeps reading on his phone about weakness.'",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire scores", from: "Psychology intern", lines: [
        "Anxiety: moderate. Depression: mild to moderate.",
      ] },
      { id: "old", kind: "old-notes", title: "Earlier PHC visit", from: "Primary health centre", lines: [
        "'Complains of weakness. Examined, normal. Given vitamins.'",
      ] },
      { id: "work", kind: "work", title: "Note from his shop partner", from: "Shop partner", lines: [
        "'He comes late and forgets repairs. He was very sharp before.'",
      ] },
    ],
    options: [
      { id: "dhat", label: "Dhat syndrome with anxiety and low mood", why: "Right. A firm belief that semen is lost in urine, causing weakness, fatigue and poor memory, with anxiety and low mood around an approaching marriage, after many local cures, fits Dhat syndrome, a culture-bound presentation of distress in South Asia. The anxiety and low mood need treatment." },
      { id: "ed", label: "A sexual dysfunction such as erectile disorder", why: "He has not described problems with erection or ejaculation; his worry is about semen loss and weakness." },
      { id: "ill", label: "Illness anxiety disorder about his health", why: "There is health worry, but the specific cultural belief about semen as vital fluid is central and is best understood as Dhat syndrome, with anxiety alongside." },
      { id: "uti", label: "A urinary infection with discharge", why: "Urine tests are normal with no sperm. A cloudy look after straining is usually normal." },
      { id: "psy", label: "A somatic delusion in psychosis", why: "His belief is culturally shared and he has no other psychotic features; it is not a delusion." },
    ],
    answer: "dhat",
    claims: [
      { id: "c1", doc: "int", ok: true, text: "Sure semen is passing in his urine, causing weakness and poor memory", why: "The core belief of Dhat syndrome." },
      { id: "c2", doc: "int", ok: true, text: "Worries he will fail as a husband; sleep and appetite poor", why: "Anxiety and depressive symptoms that usually come with Dhat." },
      { id: "c3", doc: "rx", ok: true, text: "Over 20,000 rupees spent on 'Shakti' capsules and oils", why: "Typical help-seeking from local healers for semen loss." },
      { id: "c4", doc: "lab", ok: true, text: "Urine normal with no sperm seen", why: "Shows the belief is not supported by findings." },
      { id: "c5", doc: "lab", ok: false, text: "Thyroid normal", why: "Rules out one cause; not diagnostic." },
      { id: "c6", doc: "work", ok: false, text: "Comes late and forgets repairs", why: "Impairment, not a criterion." },
      { id: "c7", doc: "old", ok: false, text: "Given vitamins at the PHC", why: "Not evidence for the diagnosis." },
    ],
    chain: [
      { doc: "Interview", finding: "Belief in semen loss causing weakness; fear about marriage", meaning: "Dhat syndrome with anxiety and low mood." },
      { doc: "Clinic bills", finding: "Many local cures", meaning: "A common pathway; costs and delays care." },
      { doc: "Urine test", finding: "Normal, no sperm", meaning: "Reassurance based on evidence." },
      { doc: "Questionnaires", finding: "Moderate anxiety, mild to moderate depression", meaning: "Treatable conditions alongside." },
    ],
    risk: "No suicidal thoughts now; ask again as low mood deepens. Financial risk from expensive cures.",
    formulation: [
      "Predisposing: cultural beliefs that semen is vital fluid; guilt about masturbation from adolescence.",
      "Precipitating: an arranged marriage approaching.",
      "Perpetuating: checking urine, reading online, costly cures that confirm the illness.",
      "Protective: a supportive brother, his own wish for help, a working shop.",
      "Presenting: weakness blamed on semen loss.",
    ],
    plan: [
      "Respectful sex education in plain words: semen is made continuously, nocturnal emissions and masturbation do not cause weakness.",
      "Treat the anxiety and low mood with CBT; share the scores with the psychiatrist.",
      "Gently discourage costly cures; involve the brother with consent.",
    ],
    errors: [
      "Laughing at or dismissing the belief.",
      "Treating only the semen worry and missing the depression.",
      "Calling the culturally shared belief a delusion.",
    ],
  },
];
