/**
 * Case files, set C: anxiety, trauma, later life and neurodevelopment in
 * adults. Original teaching cases; names, places and details are
 * invented. Server only.
 */
import type { CaseFile } from "./types";

export const CASES_C: CaseFile[] = [
  {
    id: "cf-11",
    title: "Prayers that never end",
    patient: "Mr Yusuf Ansari, 32, pharmacist",
    setting: "Psychiatry OPD, district hospital, Malegaon",
    topic: "ocd",
    level: 3,
    opening: [
      "Referred by the imam of his mosque, through his wife: 'He repeats his wudu again and again and is late for every namaz. Please help him.'",
      "Yusuf: 'If I am not clean, my prayer is not accepted. Then something will happen to my children.'",
    ],
    moves: 5,
    docs: [
      { id: "opd", kind: "opd", title: "OPD case sheet", from: "Junior resident", key: true, lines: [
        "Washes before each prayer for 20 to 40 minutes, restarting if he 'loses count' or thinks a drop of urine came out.",
        "Spends three to four hours a day on washing and repeating prayers.",
        "Says: 'I know Allah is merciful and this is too much. But the doubt does not leave me.'",
        "Hands red and cracked; uses a full bucket of water each time.",
      ] },
      { id: "fam", kind: "family", title: "Call with his wife", from: "Psychology intern", lines: [
        "'He asks me ten times: did I wash properly? If I say yes, he is calm for some minutes.'",
        "'He has become strict about the children's clothes touching the floor.'",
        "'He is not angry or sad. He is ashamed. He hides it from his brothers.'",
      ] },
      { id: "work", kind: "work", title: "Note from the pharmacy owner", from: "Employer", lines: [
        "'Yusuf is honest and careful. But he checks every bill three times and the queue gets long. Customers complain.'",
      ] },
      { id: "imam", kind: "interview", title: "Talk with the imam", from: "Psychology intern, with consent", key: true, lines: [
        "'I told him the religion does not ask for this. One washing is enough. He agrees, and then he does it again.'",
        "'Others in the community pray five times also. They do not suffer like him.'",
      ] },
      { id: "scale", kind: "scale", title: "Rating scale results", from: "Psychology intern", lines: [
        "Severe range. Highest items: time occupied, distress, and difficulty resisting.",
        "Insight rated good to fair.",
      ] },
      { id: "int", kind: "interview", title: "Interview: mental state", from: "Psychology intern", lines: [
        "Anxious, apologetic. Thoughts of being unclean come into his mind against his will.",
        "No voices. Does not believe others control his thoughts.",
        "Mood 'tired of myself'. On direct questions: no thoughts of suicide.",
      ] },
      { id: "rx", kind: "rx", title: "Slip from a skin clinic", from: "Last month", lines: [
        "'Hand dermatitis. Emollient cream after washing. Avoid excess water exposure.'",
      ] },
      { id: "old", kind: "old-notes", title: "From his college hostel years", from: "Told by his wife", lines: [
        "'His friends say in college also he checked the lock many times before exams.'",
      ] },
    ],
    options: [
      { id: "ocd", label: "Obsessive-compulsive disorder with religious themes", why: "Right. Unwanted, intrusive doubts about cleanliness and prayer, with washing and repeating rituals to reduce anxiety, taking hours a day, causing distress, recognised by him and his imam as more than his faith requires." },
      { id: "ocpd", label: "Obsessive-compulsive personality, perfectionism", why: "OCPD is a lifelong preference for order and rules that feels right to the person. Yusuf finds the doubts unwanted and distressing, and spends hours on rituals: that is OCD." },
      { id: "rel", label: "Devout religious practice within cultural norms", why: "His imam and community see this as far beyond what the faith asks, and Yusuf himself calls it too much. Culture sets the norm, and he is well outside it." },
      { id: "gad", label: "Generalised anxiety disorder about family safety", why: "GAD worry moves across many everyday topics without rituals. His fear is tied to specific doubts and is relieved by washing and repeating." },
      { id: "psy", label: "A delusional belief about being unclean", why: "He recognises the doubts as excessive and his own. Insight is good to fair, not absent, so this is not a delusion." },
    ],
    answer: "ocd",
    claims: [
      { id: "c1", doc: "opd", ok: true, text: "Three to four hours a day washing and repeating prayers", why: "Time taken shows the severity and impairment." },
      { id: "c2", doc: "opd", ok: true, text: "'I know this is too much, but the doubt does not leave me'", why: "Insight with unwanted, intrusive doubt: the core of OCD." },
      { id: "c3", doc: "imam", ok: true, text: "The imam says one washing is enough, others do not suffer like him", why: "His practice is beyond his own cultural and religious norms." },
      { id: "c4", doc: "fam", ok: true, text: "Asks his wife again and again whether he washed properly", why: "Reassurance seeking is a common compulsion that keeps OCD going." },
      { id: "c5", doc: "rx", ok: false, text: "Hand dermatitis treated with an emollient", why: "A consequence of washing, worth treating, but not diagnostic." },
      { id: "c6", doc: "work", ok: false, text: "The employer calls him honest and careful", why: "True and kind, but these traits do not support the diagnosis." },
      { id: "c7", doc: "int", ok: false, text: "No thoughts of suicide on direct questions", why: "Important for risk, not for diagnosis." },
      { id: "c8", doc: "fam", ok: false, text: "He is ashamed and hides it from his brothers", why: "Shame is common in OCD but not specific to it." },
    ],
    chain: [
      { doc: "OPD case sheet", finding: "Hours of washing driven by doubt he sees as excessive", meaning: "Obsessions with compulsions, insight present." },
      { doc: "Imam", finding: "Practice well beyond what the faith or community asks", meaning: "Not a cultural norm." },
      { doc: "Wife", finding: "Reassurance seeking, rules for the children's clothes", meaning: "Compulsions spreading into family life." },
      { doc: "Rating scale", finding: "Severe, hard to resist, insight good to fair", meaning: "Confirms severity and the specifier." },
    ],
    risk: "No suicidal thoughts. Risks are skin damage, job loss and family strain. Ask about mood at each visit, as depression often follows severe OCD.",
    formulation: [
      "Predisposing: checking traits since college.",
      "Precipitating: unclear; worsened with new responsibilities as a father.",
      "Perpetuating: washing and reassurance that bring short relief, accommodation by his wife.",
      "Protective: good insight, an imam who supports treatment, a stable job and family.",
      "Presenting: late for every prayer after long washing.",
    ],
    plan: [
      "Explain OCD in words that respect his faith; with consent, involve the imam as an ally.",
      "Exposure and response prevention: for example, a single wudu with a fixed amount of water, then stopping despite the doubt.",
      "Teach his wife to step back from reassurance kindly.",
      "Share the severity rating with the psychiatrist, who may advise medicine alongside therapy.",
    ],
    errors: [
      "Treating it as religious devotion and not offering help.",
      "Arguing about religion instead of working with the doubt.",
      "Calling it OCPD because he is careful by nature.",
    ],
  },
  {
    id: "cf-12",
    title: "After the bus",
    patient: "Mr Ramesh Bhoi, 38, state transport bus conductor",
    setting: "Psychiatry OPD, civil hospital, Vadodara",
    topic: "trauma",
    level: 3,
    opening: [
      "Referral from the depot medical officer: 'Unfit for duty since bus accident five months ago. Headaches, poor sleep. Fitness opinion needed.'",
      "Ramesh: 'When I close my eyes I see the boy under the wheel. I cannot go near the depot.'",
    ],
    moves: 5,
    docs: [
      { id: "opd", kind: "opd", title: "OPD case sheet", from: "Junior resident", key: true, lines: [
        "Five months ago the bus he was on overturned on the highway; a schoolboy died; Ramesh helped pull passengers out.",
        "Since then: images of the boy that come suddenly, nightmares most nights, startles at horns, sleeps with the light on.",
        "Avoids the depot, highways and news about accidents. Took the train to his sister's house to avoid buses.",
        "Feels guilty that he could not save the boy; feels cut off from his wife.",
      ] },
      { id: "work", kind: "work", title: "Depot letter", from: "Depot manager", key: true, lines: [
        "'Before the accident Ramesh had a clean record for fourteen years.'",
        "'He came back once for duty, shook and sweated when the bus started, and asked to get down.'",
      ] },
      { id: "fam", kind: "family", title: "Call with his wife", from: "Psychology intern", lines: [
        "'He shouts in his sleep. He has become irritable with our daughter over small things.'",
        "'He has started drinking a quarter of country liquor at night to sleep.'",
        "'He does not go to the temple now. He says God did not save that child.'",
      ] },
      { id: "lab", kind: "lab", title: "CT head and neurology note", from: "Casualty records", lines: [
        "CT head on the day of the accident: normal. No loss of consciousness reported. Small cut on the forehead, stitched.",
        "Neurology review last month: 'Tension-type headache. No neurological deficit.'",
      ] },
      { id: "scale", kind: "scale", title: "Checklist scores", from: "Psychology intern", lines: [
        "High on intrusions, avoidance, negative mood and thoughts, and arousal.",
        "Depression screen: moderate.",
      ] },
      { id: "int", kind: "interview", title: "Interview: risk", from: "Psychology intern", lines: [
        "Asked directly: has thought 'it should have been me', no plan, no intent; thinks of his daughter.",
        "Drinks about 180 ml of country liquor most nights for two months.",
      ] },
      { id: "rx", kind: "rx", title: "Slip from a private clinic", from: "Three months ago", lines: [
        "'Tab. diclofenac for headache. Tab. clonazepam 0.5 mg at night.' He ran out and did not go back.",
      ] },
      { id: "old", kind: "old-notes", title: "Insurance surveyor's note", from: "Insurance company", lines: [
        "'Claimant reports ongoing symptoms. Medical opinion awaited for compensation.'",
      ] },
    ],
    options: [
      { id: "ptsd", label: "Post-traumatic stress disorder after the accident", why: "Right. He was in a life-threatening crash and saw a child die. For five months he has had intrusive images, nightmares, avoidance, negative changes in mood and thinking, and startle and poor sleep, with clear loss of function." },
      { id: "asd", label: "Acute stress disorder after the accident", why: "Acute stress disorder lasts from three days to one month after the event. He is five months on." },
      { id: "tbi", label: "Post-concussion symptoms after a head injury", why: "There was no loss of consciousness, the CT was normal and neurology found no deficit. His symptoms are trauma memories and avoidance, not a head injury picture." },
      { id: "adj", label: "Adjustment disorder after a stressful event", why: "Adjustment disorder is used when the response does not meet criteria for another disorder. He meets the full criteria for PTSD." },
      { id: "mal", label: "Exaggerating symptoms for a compensation claim", why: "A claim is pending, but his symptoms are consistent across the depot, his wife and testing, he tried to return to work, and the pattern is specific. Assume genuine distress unless strong evidence says otherwise." },
    ],
    answer: "ptsd",
    claims: [
      { id: "c1", doc: "opd", ok: true, text: "Sudden images of the boy, nightmares, startle at horns", why: "Intrusion and arousal symptoms." },
      { id: "c2", doc: "opd", ok: true, text: "Avoids the depot, highways and accident news", why: "Avoidance of reminders." },
      { id: "c3", doc: "work", ok: true, text: "Shook and sweated when a bus started on his return to duty", why: "A physical stress response to reminders, seen by others." },
      { id: "c4", doc: "fam", ok: true, text: "Irritable, cut off and lost faith since the accident", why: "Negative changes in mood and beliefs." },
      { id: "c5", doc: "lab", ok: true, text: "CT head normal on the day", why: "Rules out a head injury picture, a look-alike on the list." },
      { id: "c6", doc: "old", ok: false, text: "An insurance claim is pending", why: "Context to note, not evidence for or against the diagnosis on its own." },
      { id: "c7", doc: "rx", ok: false, text: "Clonazepam was prescribed for sleep", why: "Not a diagnostic clue; benzodiazepines are not recommended for PTSD." },
      { id: "c8", doc: "scale", ok: false, text: "Depression screen in the moderate range", why: "Depression often comes with PTSD; it needs care, but it does not make the PTSD diagnosis." },
    ],
    chain: [
      { doc: "OPD case sheet", finding: "A life-threatening event with a death witnessed; intrusions and avoidance since", meaning: "Trauma exposure plus core PTSD symptoms." },
      { doc: "Depot letter", finding: "Fourteen years of good work, then shaking on the bus", meaning: "Clear change and loss of function." },
      { doc: "Wife", finding: "Nightmares, irritability, alcohol to sleep", meaning: "Arousal symptoms and a new risk." },
      { doc: "Timeline", finding: "Five months since the event", meaning: "Past the one month line: PTSD, not acute stress disorder." },
    ],
    risk: "Thoughts that 'it should have been me' without a plan; new nightly drinking. Ask again at every visit, screen for dependence, and agree a safety plan with his wife.",
    formulation: [
      "Predisposing: none known; a steady man with a long clean record.",
      "Precipitating: a bus crash in which a child died while he tried to help.",
      "Perpetuating: avoidance, guilt about the boy, drinking to sleep, the pending claim and fitness question.",
      "Protective: a supportive wife and daughter, a willing employer, his wish to work again.",
      "Presenting: unable to return to duty with images and nightmares.",
    ],
    plan: [
      "Explain PTSD to him and his wife: a normal brain reacting to an abnormal event, and treatable.",
      "Trauma-focused therapy (trauma-focused CBT or EMDR), with work on the guilt about the boy.",
      "Address the drinking early; share it and the depression screen with the psychiatrist.",
      "Plan a graded return to work with the depot: first visits to the depot, then short rides, then duty.",
    ],
    errors: [
      "Calling it malingering because a compensation claim exists.",
      "Using acute stress disorder months after the event.",
      "Missing the new drinking.",
    ],
  },
  {
    id: "cf-13",
    title: "Not himself",
    patient: "Mr Prakash Joshi, 58, chartered accountant",
    setting: "Memory and neuropsychiatry clinic, Mumbai",
    topic: "neurocognitive",
    level: 5,
    opening: [
      "Referral from a psychiatrist in private practice: 'Two years of behaviour change, treated as depression and midlife crisis. Not responding. Please assess.'",
      "His wife: 'He was a gentleman. Now he says rude things to strangers and eats sweets by the box.'",
      "Prakash, smiling: 'I am perfectly fine. She worries too much.'",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Long call with his wife", from: "Psychology intern", key: true, lines: [
        "'He made a joke about a neighbour's death at the funeral. He did not seem to understand why people were upset.'",
        "'He takes food from other people's plates at weddings. He eats a full box of pedas in one go.'",
        "'He does not care about the grandchildren now. He used to adore them.'",
        "'His memory for dates and appointments is mostly fine.'",
      ] },
      { id: "work", kind: "work", title: "Letter from his firm's senior partner", from: "Senior partner", key: true, lines: [
        "'Prakash missed filing deadlines for two major clients and made inappropriate remarks to a junior. We have had to ask him to step back.'",
        "'He signed off two unusual investments without telling us.'",
      ] },
      { id: "cog", kind: "scale", title: "Cognitive testing", from: "Clinical psychologist", lines: [
        "Orientation and recall of a short story: near normal.",
        "Verbal fluency (words starting with a letter): very low. Planning and switching tasks: poor.",
        "Makes errors he does not notice; laughs them off.",
      ] },
      { id: "scan", kind: "lab", title: "MRI brain report", from: "Radiology", lines: [
        "Atrophy of the frontal lobes and front of the temporal lobes, more than expected for age. Hippocampi relatively preserved.",
      ] },
      { id: "rx", kind: "rx", title: "Previous prescriptions", from: "Two years of slips", lines: [
        "Escitalopram, then venlafaxine, then mirtazapine. 'No change. Patient denies sadness.'",
      ] },
      { id: "opd", kind: "opd", title: "Earlier psychiatric notes", from: "Private psychiatrist", lines: [
        "'Apathy, social withdrawal from family. ? Depression. No guilt or tearfulness. Sleep normal.'",
      ] },
      { id: "lab", kind: "lab", title: "Blood tests", from: "Laboratory", lines: [
        "Thyroid, B12, syphilis serology, HIV and sugar: normal.",
      ] },
      { id: "hist", kind: "old-notes", title: "Family history note", from: "Wife's account", lines: [
        "'His father became strange and lost his job in his fifties. They said it was madness. He died in a mental hospital.'",
      ] },
    ],
    options: [
      { id: "ftd", label: "Behavioural variant frontotemporal dementia", why: "Right. Two years of disinhibition, loss of empathy, apathy, compulsive sweet eating and poor judgement, with fairly preserved memory, poor fluency and planning, frontal and anterior temporal atrophy, and a father with a similar story in his fifties." },
      { id: "ad", label: "Early-onset Alzheimer's disease", why: "Alzheimer's usually begins with memory loss and hippocampal shrinkage. His memory is near normal and the change is in behaviour and judgement." },
      { id: "dep", label: "Late-onset depression with apathy", why: "Three antidepressants did not help, he denies sadness, and he has no guilt or sleep change. Disinhibition and sweet eating are not depression." },
      { id: "bp", label: "A late first episode of bipolar mania", why: "He has no sustained elevated mood, no reduced need for sleep and no pressured speech. A new mania at 58 needs a medical cause looked for, which here is a frontal degeneration." },
      { id: "mid", label: "A midlife crisis with personality change", why: "This is a progressive loss of empathy, judgement and executive function with brain atrophy. Calling it a crisis delays a diagnosis that matters for safety, money and family planning." },
    ],
    answer: "ftd",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "A joke at a funeral without understanding why people were upset", why: "Loss of social understanding and empathy." },
      { id: "c2", doc: "fam", ok: true, text: "Eats a whole box of pedas, takes food from plates", why: "Change in eating, typical of the behavioural variant." },
      { id: "c3", doc: "scan", ok: true, text: "Frontal and anterior temporal atrophy with preserved hippocampi", why: "The scan pattern of frontotemporal dementia." },
      { id: "c4", doc: "cog", ok: true, text: "Poor fluency and planning with near normal recall", why: "An executive, not memory-led, profile." },
      { id: "c5", doc: "rx", ok: false, text: "Three antidepressants did not help", why: "A prompt to rethink, but on its own not evidence for FTD." },
      { id: "c6", doc: "lab", ok: false, text: "Thyroid, B12 and syphilis tests normal", why: "Rules out reversible causes but does not point to FTD." },
      { id: "c7", doc: "opd", ok: false, text: "Sleep normal", why: "Argues against depression a little, but does not support FTD." },
      { id: "c8", doc: "work", ok: false, text: "He was asked to step back at work", why: "A consequence, not a diagnostic feature." },
    ],
    chain: [
      { doc: "Wife and firm", finding: "Disinhibition, lost empathy, sweet eating, poor financial judgement", meaning: "The behavioural core of bvFTD." },
      { doc: "Cognitive testing", finding: "Executive failure with fair memory", meaning: "Frontal pattern." },
      { doc: "MRI", finding: "Frontal and anterior temporal atrophy", meaning: "Supports the diagnosis." },
      { doc: "Family history", finding: "Father with a similar illness in his fifties", meaning: "A possible inherited form; genetic counselling may be offered." },
    ],
    risk: "Financial risk (unusual investments, client money), risk to reputation, and road safety if he drives. Ask about driving. Caregiver strain on his wife is high. Low risk of suicide but still ask.",
    formulation: [
      "Predisposing: family history of a similar illness in his father.",
      "Precipitating: a slow degenerative process; no single trigger.",
      "Perpetuating: lack of insight, misreading as depression or a crisis, no protection of finances.",
      "Protective: a devoted, observant wife; a firm that wrote honestly; access to a memory clinic.",
      "Presenting: behaviour change misread for two years.",
    ],
    plan: [
      "Share the full picture with the psychiatrist and neurologist, who confirm the diagnosis and review the antidepressants.",
      "Explain the illness to his wife and children with care: a brain disease, not bad character.",
      "Protect money and work: with legal advice, plan a power of attorney for finances and, for care, an advance directive and nominated representative while he can still take part.",
      "Caregiver support for his wife, and strategies for eating and social situations.",
    ],
    errors: [
      "Repeated antidepressant trials without a cognitive assessment.",
      "Reassurance from normal memory, missing executive and behavioural change.",
      "Calling it a midlife crisis.",
    ],
  },
  {
    id: "cf-14",
    title: "Shaky after the stomach upset",
    patient: "Mr Venkatesh Rao, 61, retired railway clerk",
    setting: "Psychiatry OPD follow-up, government hospital, Vijayawada",
    topic: "medicines",
    level: 4,
    opening: [
      "His son, at the OPD counter: 'Appa is on lithium for twenty years. Since three days he is shaky, vomiting and talking confused. We thought his bipolar is coming back.'",
      "You are the psychology intern who saw him for his routine check last month.",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Talk with his son", from: "Psychology intern", key: true, lines: [
        "'He had loose motions for four days last week in the heat. He was not drinking much water.'",
        "'His knee was paining, so the medical shop gave him a strong painkiller, twice daily.'",
        "'He has not been talking fast or spending. He is sleepy and confused.'",
      ] },
      { id: "rx", kind: "rx", title: "Medicine strip from the shop", from: "Brought by the son", key: true, lines: [
        "Ibuprofen 400 mg strip, half used.",
        "His regular slip: 'Lithium carbonate, usual dose, unchanged for years. Amlodipine for BP.'",
      ] },
      { id: "nurse", kind: "nurse", title: "OPD triage", from: "OPD nurse", lines: [
        "Coarse tremor of both hands. Unsteady walking; needs support. Pulse 64. BP 104/66.",
        "Tongue dry. Drowsy but rousable.",
      ] },
      { id: "old", kind: "old-notes", title: "Last month's OPD note", from: "Psychology intern", lines: [
        "'Euthymic. Fine tremor as usual. Doing yoga. Lithium level last done eight months ago, within range.'",
      ] },
      { id: "int", kind: "interview", title: "Brief bedside check", from: "Psychology intern", lines: [
        "Slurred speech. Loses track of the question. Does not know the day.",
        "No elated mood, no grand ideas, no voices.",
      ] },
      { id: "lab", kind: "lab", title: "Old blood report", from: "Eight months ago", lines: [
        "Lithium level in range. Kidney function mildly reduced for age. Thyroid slightly underactive, on review.",
      ] },
      { id: "work", kind: "work", title: "Pension office letter", from: "Brought by mistake", lines: [
        "'Your annual life certificate is due. Please appear in person.'",
      ] },
      { id: "sc", kind: "scale", title: "Rating scale results", from: "Last month", lines: [
        "No manic or depressive symptoms on rating.",
      ] },
    ],
    options: [
      { id: "litox", label: "Lithium toxicity causing a confusional state", why: "Right. Dehydration from diarrhoea and an over-the-counter ibuprofen both raise lithium levels, in an older man with reduced kidney function. Coarse tremor, unsteadiness, slurred speech, vomiting and confusion are signs of toxicity. It is a medical emergency." },
      { id: "mania", label: "A relapse of mania after years of stability", why: "He has no elation, no reduced need for sleep and no grand ideas. He is drowsy and confused, which points to a physical cause." },
      { id: "dem", label: "Dementia that has become obvious recently", why: "Dementia does not appear in three days with vomiting, a coarse tremor and unsteadiness. This is an acute confusional state." },
      { id: "gastro", label: "Dehydration alone from gastroenteritis", why: "Dehydration is part of the story, but in someone on lithium it raises the level, and the neurological signs point to toxicity, which needs specific action." },
      { id: "stroke", label: "A stroke causing slurred speech", why: "Slurred speech and unsteadiness need a medical check, but both hands shake, there are no one-sided signs, and the setting of dehydration and ibuprofen on lithium fits toxicity." },
    ],
    answer: "litox",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "Four days of loose motions in the heat, drinking little", why: "Dehydration cuts lithium clearance and raises the level." },
      { id: "c2", doc: "rx", ok: true, text: "Ibuprofen twice daily from the medical shop", why: "NSAIDs raise lithium levels." },
      { id: "c3", doc: "nurse", ok: true, text: "Coarse tremor and unsteady walking", why: "A coarse tremor with ataxia suggests toxicity, unlike his usual fine tremor." },
      { id: "c4", doc: "lab", ok: true, text: "Kidney function mildly reduced for age", why: "Lower clearance makes toxicity more likely." },
      { id: "c5", doc: "old", ok: false, text: "A fine tremor 'as usual' last month", why: "A fine tremor is common at normal levels; the change to coarse is the clue." },
      { id: "c6", doc: "lab", ok: false, text: "Thyroid slightly underactive", why: "Common on lithium and worth reviewing, but it does not cause this acute picture." },
      { id: "c7", doc: "sc", ok: false, text: "No mood symptoms on last month's rating", why: "Shows he was stable, but does not show toxicity." },
      { id: "c8", doc: "work", ok: false, text: "A life certificate is due at the pension office", why: "Not clinically relevant." },
    ],
    chain: [
      { doc: "Son", finding: "Diarrhoea, little water, a new painkiller", meaning: "Two causes of a rising lithium level." },
      { doc: "Medicine strip", finding: "Ibuprofen, plus lithium unchanged", meaning: "An interaction the shop did not check." },
      { doc: "Triage and bedside check", finding: "Coarse tremor, ataxia, slurred speech, confusion", meaning: "Signs of lithium toxicity." },
      { doc: "Old blood report", finding: "Reduced kidney function", meaning: "Higher risk in older age." },
    ],
    risk: "Life-threatening. Lithium toxicity can cause seizures, kidney damage and death. Tell the psychiatrist immediately and arrange emergency medical care for a lithium level, kidney tests and treatment. Do not wait for a routine appointment.",
    formulation: [
      "Predisposing: long-term lithium, older age, reduced kidney function.",
      "Precipitating: diarrhoea in the heat and an over-the-counter NSAID.",
      "Perpetuating: an overdue lithium level and no warning about painkillers.",
      "Protective: an observant son, an OPD that knows him.",
      "Presenting: shaky, vomiting and confused, mistaken for relapse.",
    ],
    plan: [
      "Raise at once with the psychiatrist: suspected lithium toxicity, needs emergency medical care.",
      "Once safe, psychoeducation for him and his son: the signs of toxicity, drinking enough water, and asking before any painkiller or new medicine.",
      "A written card for the medical shop and other doctors: 'On lithium. Avoid NSAIDs unless the psychiatrist agrees.'",
      "Help the family keep track of when blood levels are due.",
    ],
    errors: [
      "Reading confusion as a manic relapse.",
      "Seeing tremor as 'usual' without noticing it became coarse.",
      "Booking a routine review instead of sending him for emergency care.",
    ],
  },
  {
    id: "cf-15",
    title: "Always the odd one out",
    patient: "Ms Tanvi Shah, 26, data analyst",
    setting: "Adult neurodevelopmental clinic, Ahmedabad",
    topic: "neurodevelopmental",
    level: 4,
    opening: [
      "Self-referral after reading about autism in women: 'I have been treated for anxiety for years. I think something else explains my whole life.'",
      "Tanvi: 'I can do my job perfectly. I cannot do the tea break.'",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Developmental history from her mother", from: "Psychology intern", key: true, lines: [
        "'As a small child she lined up her toys and screamed if anyone moved them. She did not like haircuts or new clothes.'",
        "'She talked early, but like a grown-up, and only about planets. She did not play pretend with other children.'",
        "'She covered her ears at Navratri garba every year.'",
      ] },
      { id: "school", kind: "school", title: "Old school diaries", from: "Kept by her mother", key: true, lines: [
        "Class 3: 'Excellent in maths. Prefers to sit alone in the break. Does not join group games.'",
        "Class 7: 'Takes jokes literally. Was upset when the timetable changed.'",
      ] },
      { id: "work", kind: "work", title: "Manager's appraisal remarks", from: "Shared by Tanvi", lines: [
        "'Outstanding accuracy and depth in data work. Needs to improve on informal communication; can seem blunt in meetings.'",
      ] },
      { id: "int", kind: "interview", title: "Interview with Tanvi", from: "Psychology intern", lines: [
        "Practises conversations in front of a mirror; copies phrases from TV series.",
        "Exhausted after social events; needs a quiet room for hours afterwards.",
        "Eats the same lunch every day; finds fluorescent lights painful.",
        "Has felt different from others for as long as she can remember, not only since a stress.",
      ] },
      { id: "rx", kind: "rx", title: "Previous prescriptions", from: "Two psychiatrists", lines: [
        "Escitalopram for 'social anxiety', some help with worry. Clonazepam as needed, rarely used.",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire scores", from: "Psychology intern", lines: [
        "Above the screening threshold for social communication and for restricted, repetitive behaviours and sensory differences.",
        "Social anxiety questionnaire: moderate.",
      ] },
      { id: "lab", kind: "lab", title: "Thyroid and blood counts", from: "Laboratory", lines: [
        "Normal.",
      ] },
      { id: "fr", kind: "interview", title: "Call with her close friend", from: "Psychology intern, with consent", lines: [
        "'She is very loyal. She does not get hints. If I say I am fine, she believes it.'",
        "'She was never shy with me. She just did not know what to do with groups.'",
      ] },
    ],
    options: [
      { id: "asd", label: "Autism spectrum disorder, without intellectual disability", why: "Right. Lifelong differences in social communication (literal understanding, difficulty with groups and informal talk, masking by rehearsing), with restricted interests, need for sameness and sensory sensitivity, present from early childhood and causing difficulty now." },
      { id: "sad", label: "Social anxiety disorder of long standing", why: "Social anxiety is a fear of judgement in social situations. Tanvi's difficulties include sensory sensitivity, sameness, literal understanding and early childhood signs, which anxiety does not explain. Anxiety can sit alongside autism." },
      { id: "szd", label: "Schizoid personality with little wish for others", why: "Schizoid personality involves little desire for relationships. Tanvi wants connection, has a close friend and works hard to fit in." },
      { id: "ocd", label: "OCD with a need for sameness and order", why: "OCD rituals are driven by unwanted thoughts and anxiety. Her routines and interests are comforting and have been there since early childhood." },
      { id: "adhd", label: "Adult ADHD with social difficulties", why: "There is no history of inattention, impulsivity or restlessness across settings. Her focus at work is excellent." },
    ],
    answer: "asd",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "Lined up toys and could not bear them moved; no pretend play", why: "Early repetitive behaviour and social play differences." },
      { id: "c2", doc: "school", ok: true, text: "Takes jokes literally; upset by a timetable change", why: "Literal communication and need for sameness, recorded at school." },
      { id: "c3", doc: "int", ok: true, text: "Rehearses conversations and copies phrases from TV", why: "Masking, which is common in autistic women and girls." },
      { id: "c4", doc: "int", ok: true, text: "Fluorescent lights are painful; same lunch daily", why: "Sensory sensitivity and sameness." },
      { id: "c5", doc: "rx", ok: false, text: "Escitalopram helped her worry a little", why: "Anxiety is common alongside autism; response says nothing about autism itself." },
      { id: "c6", doc: "work", ok: false, text: "Outstanding accuracy in data work", why: "A strength many autistic people have, but strengths are not criteria." },
      { id: "c7", doc: "scale", ok: false, text: "Moderate social anxiety score", why: "Shows co-occurring anxiety, not autism." },
      { id: "c8", doc: "lab", ok: false, text: "Normal thyroid and blood counts", why: "Not relevant to this diagnosis." },
    ],
    chain: [
      { doc: "Mother", finding: "Early lining up, sensory upset, no pretend play, intense interest", meaning: "Signs present from early childhood." },
      { doc: "School diaries", finding: "Alone at breaks, literal, upset by change", meaning: "Recorded evidence across years." },
      { doc: "Interview", finding: "Masking, exhaustion after socialising, sensory pain", meaning: "Current difficulties, often hidden in women." },
      { doc: "Questionnaire", finding: "Above threshold in both domains", meaning: "Supports a full diagnostic assessment." },
    ],
    risk: "Autistic adults, especially women diagnosed late, have higher rates of depression and suicidal thoughts. Ask directly, and about burnout from masking.",
    formulation: [
      "Predisposing: a neurodevelopmental difference present from early childhood.",
      "Precipitating: rising social demands at work.",
      "Perpetuating: years of being treated only for anxiety; masking that drains her.",
      "Protective: a loyal friend, a supportive mother, strong work skills.",
      "Presenting: 'I cannot do the tea break' after years of anxiety treatment.",
    ],
    plan: [
      "Complete a full diagnostic assessment with a structured interview and the developmental history.",
      "Share the findings in a way that affirms her: a different way of being, with strengths and needs.",
      "Reasonable adjustments at work if she wishes (quiet space, clear written instructions, fewer informal meetings).",
      "Keep supporting the anxiety, now with an autism-informed approach.",
    ],
    errors: [
      "Stopping at social anxiety because she is articulate and successful.",
      "Missing autism because she masks well.",
      "Skipping the developmental history from a parent.",
    ],
  },
];
