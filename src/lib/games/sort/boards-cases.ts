import { exams } from "../tags";
import type { SortBoard, SortItem } from "./boards";

/**
 * Case Sort boards (sb-64 on): every tile is a small patient picture, not a
 * criterion, so the student sorts real presentations into look-alike
 * disorders. Each tile's reason is two short sentences: why it belongs, and
 * what tells it from its neighbours. Tile ids use their own prefix ("k").
 * Server code only: the answers are here.
 */

let n = 0;
const it = (text: string, why: string): SortItem => ({ id: `k${(++n).toString(36)}`, text, why });

export const BOARDS_CASES: SortBoard[] = [
  {
    id: "sb-64",
    title: "Who hears voices?",
    topic: "psychosis",
    difficulty: 2,
    module: "psychosis",
    objective: "Sort patients who hear or see things into psychosis, delirium, drugs or grief.",
    exams: exams("core"),
    groups: [
      { dx: "schizophrenia", threshold: null, items: [
        it("Ravi, 23: voices discuss him for eight months; he stopped bathing and left college", "Long-lasting third-person voices with decline fit schizophrenia. There is no drug, grief or confusion to explain it."),
        it("Leena, 26: believes her thoughts are broadcast on TV; affect flat for a year", "Thought broadcasting and negative symptoms over many months fit schizophrenia. She is alert and oriented, unlike delirium."),
        it("Arjun, 30: voices continue a year after he quit cannabis", "Psychosis that persists long after the drug stops is not substance-induced. Duration points to schizophrenia."),
        it("Farhan, 21: speech drifts and he laughs alone; slow decline since Class 12", "Disorganisation with a long prodrome fits schizophrenia. Nothing acute or medical explains it."),
      ] },
      { dx: "delirium", threshold: null, items: [
        it("Mr Rao, 79: sees snakes at night after surgery, clearer in the morning", "Night-time visual hallucinations that fluctuate after surgery suggest delirium. Attention and the time course are the clues."),
        it("Mrs Pillai, 84: with a urine infection, picks at the sheets and talks to her late sister", "Sudden confusion with infection and visual phenomena is delirium. Treat the cause and recheck."),
        it("Mr Das, 70: cannot say months backwards, sees men in the corner since yesterday", "Inattention and new hallucinations of sudden onset fit delirium, not a primary psychosis. Look for a sudden start, poor attention and a swing across the day."),
        it("Mrs Joseph, 72: pneumonia, drowsy by day, shouting at night, cannot name the hospital", "Acute illness with poor attention and a swing across the day is delirium. Look for a sudden start, poor attention and a swing across the day."),
      ] },
      { dx: "substance-psychosis", threshold: null, items: [
        it("Kabir, 19: paranoid and hearing threats during a three-day amphetamine binge", "Psychosis during heavy stimulant use is substance-induced. It should settle within days to weeks of stopping."),
        it("Neha, 22: suspicious for a day after strong bhang at Holi, now settling", "Brief psychosis tied to cannabis intoxication that settles fits a substance-induced picture. Look for symptoms that start and stop with the drug or medicine."),
        it("Vikram, 28: hears voices only in the weeks he uses mephedrone", "Symptoms that track drug use point to substance-induced psychosis. Look for symptoms that start and stop with the drug or medicine."),
        it("Sana, 24: first voices after starting high-dose steroids for lupus", "Steroids can trigger psychosis. The timing with the medicine is the clue."),
      ] },
      { dx: "bereavement", threshold: null, items: [
        it("Mrs Gupta, 66: hears her late husband call her name as she falls asleep", "Hearing a dead loved one, especially at sleep onset, is common in grief and not a sign of psychosis. Look for a recent loss, insight, and no other psychotic signs."),
        it("Raghu, 40: feels his late mother's presence in the kitchen, finds it comforting", "Sensing the presence of the dead is a common, often comforting, bereavement experience. Look for a recent loss, insight, and no other psychotic signs."),
        it("Anita, 35: sees her son's face for a moment in a crowd, weeks after his death", "Brief perceptions of the dead person occur in normal grief. She knows he has died."),
        it("Prakash, 58: talks to his wife's photo daily and hears her reply in his mind", "Inner conversations with the dead are common in grief. Reality testing is intact."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR (schizophrenia, delirium, substance-induced psychotic disorder, bereavement)"],
  },
  {
    id: "sb-65",
    title: "After the baby",
    topic: "depression",
    difficulty: 3,
    module: "depression",
    objective: "Sort new mothers into depression, mania or psychosis, OCD or an adjustment reaction.",
    exams: exams("clin"),
    groups: [
      { dx: "mdd", threshold: null, items: [
        it("Pooja, 3 weeks postpartum: hopeless, wakes at 3 am even when the baby sleeps", "Persistent low mood with sleep loss beyond the baby's waking fits depression with peripartum onset. Look for low mood or lost interest most days, with guilt, sleep and appetite change."),
        it("Rina: feels she is a bad mother, has lost interest in everything since the birth", "Guilt and loss of interest across life point to a depressive episode. Look for low mood or lost interest most days, with guilt, sleep and appetite change."),
        it("Ayesha: tearful most days for two months, thinks her family would be better without her", "Persistent low mood with thoughts of death is depression and needs a risk assessment. Look for low mood or lost interest most days, with guilt, sleep and appetite change."),
        it("Divya: cannot enjoy her baby, eats little, feels slowed for many weeks", "Anhedonia, appetite loss and slowing over weeks fit a depressive episode. Look for low mood or lost interest most days, with guilt, sleep and appetite change."),
      ] },
      { dx: "bipolar-1", threshold: null, items: [
        it("Nandini, day 8: no sleep, fast talk, believes the baby was swapped", "Mania with a delusion within days of birth is postpartum psychosis, often bipolar. It is an emergency."),
        it("Payel, day 5: elated, plans to open a school, then fearful within the hour", "Sudden elation with mood swings after birth suggests a manic, bipolar-type psychosis. Look for days of high or irritable mood, little sleep and fast speech."),
        it("Swati, day 10: hears God tell her the baby is special; spends all night cleaning", "Hallucinations and overactivity after birth point to postpartum psychosis. Look for days of high or irritable mood, little sleep and fast speech."),
        it("Leela, a week after birth, with a past manic episode: not sleeping, talking over everyone", "A known bipolar history plus postpartum sleep loss brings a high risk of mania. Look for days of high or irritable mood, little sleep and fast speech."),
      ] },
      { dx: "ocd", threshold: null, items: [
        it("Meera: horrified by sudden images of dropping the baby, avoids the stairs", "Unwanted, horrifying images with avoidance are intrusive thoughts of OCD, not intent. Look for unwanted thoughts she sees as excessive, and rituals or avoidance."),
        it("Fatima: checks the baby's breathing every ten minutes all night, knows it is too much", "Checking driven by doubt that she sees as excessive fits perinatal OCD. Look for unwanted thoughts she sees as excessive, and rituals or avoidance."),
        it("Ritu: washes bottles for an hour, fearing germs, cannot stop though she tries", "Contamination fears with washing rituals she resists fit OCD. Look for unwanted thoughts she sees as excessive, and rituals or avoidance."),
        it("Sneha: will not bathe the baby alone because of an image of drowning him", "Avoidance to prevent a feared, unwanted act shows the thought is ego-dystonic, typical of OCD. Look for unwanted thoughts she sees as excessive, and rituals or avoidance."),
      ] },
      { dx: "adjustment", threshold: null, items: [
        it("Kiran: stressed and tearful since twins arrived, but enjoys them and sleeps when she can", "Distress tied to a real stressor, without a full depressive episode, fits an adjustment reaction. Look for a clear stressor and too few symptoms for another disorder."),
        it("Jaya: anxious since moving to her in-laws' home after delivery, eases on visits home", "Symptoms that track a specific stressor and ease when it lifts suggest adjustment disorder. Look for a clear stressor and too few symptoms for another disorder."),
        it("Tanya: low after her job offer was withdrawn during pregnancy, too few symptoms for depression", "Distress after a stressor that does not meet depression criteria is adjustment disorder. Look for a clear stressor and too few symptoms for another disorder."),
        it("Mini: tearful after a hard caesarean, improving as she recovers", "A reaction linked to a stressor and improving with it fits adjustment, not depression. Look for a clear stressor and too few symptoms for another disorder."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR (peripartum onset specifier, OCD, adjustment disorder)"],
  },
  {
    id: "sb-66",
    title: "Attacks and faints",
    topic: "somatic",
    difficulty: 3,
    module: "more-disorders",
    objective: "Sort attacks into functional seizures, panic, factitious illness or malingering.",
    exams: exams("clin"),
    groups: [
      { dx: "fnd", threshold: null, items: [
        it("Shalini, 19: long attacks with eyes shut tight, normal EEG during them", "Eyes closed and a normal EEG during typical attacks are positive signs of dissociative seizures. Look for positive signs on examination and normal tests; it is not voluntary."),
        it("Raju, 32: sudden weak leg after a fight; strength returns when distracted", "A positive sign (Hoover's) points to functional weakness. It is not voluntary."),
        it("Mala, 25: shaking attacks that wax and wane for twenty minutes, eyes shut, normal tests", "Long, fluctuating attacks with eyes shut and normal tests fit functional seizures. Look for positive signs on examination and normal tests; it is not voluntary."),
        it("Imran, 40: cannot speak after his brother's death; tests are normal; distressed by it", "A functional symptom with normal tests and real distress fits FND. Look for positive signs on examination and normal tests; it is not voluntary."),
      ] },
      { dx: "panic", threshold: null, items: [
        it("Rohit, 31: racing heart, tingling hands, sure he is dying; peaks in ten minutes", "A fast-peaking surge of fear with body symptoms is a panic attack. Look for a surge of fear that peaks in minutes and worry about the next one."),
        it("Asha, 27: wakes at night breathless and terrified, ECG normal, fears the next one", "Unexpected attacks with worry about more fit panic disorder. Look for a surge of fear that peaks in minutes and worry about the next one."),
        it("Deepak, 35: avoids the metro after attacks there, checks his pulse often", "Avoidance and checking after attacks are part of panic disorder. Look for a surge of fear that peaks in minutes and worry about the next one."),
        it("Priya, 29: feels unreal and dizzy at the peak of a ten-minute fear surge", "Derealisation can be part of a panic attack. Look for a surge of fear that peaks in minutes and worry about the next one."),
      ] },
      { dx: "factitious", threshold: null, items: [
        it("A nurse injects herself with insulin and presents with low sugar, no money involved", "Deliberately producing illness without an outside reward is factitious disorder. Look for deliberate deception to be a patient, with no outside reward."),
        it("A man adds blood to his urine sample to be admitted again", "Deliberate falsification to take the sick role points to factitious disorder. Look for deliberate deception to be a patient, with no outside reward."),
        it("A woman reports seizures in many hospitals under different names, seeking surgery", "Hidden deception to be a patient, with no external gain, is factitious. Look for deliberate deception to be a patient, with no outside reward."),
        it("A student heats the thermometer to show fever and stays on the ward happily", "Faking signs to stay a patient without a reward fits factitious disorder. Look for deliberate deception to be a patient, with no outside reward."),
      ] },
      { dx: "malingering", threshold: null, items: [
        it("A man claims blindness after a minor accident while his compensation claim is pending", "Faking symptoms for an outside reward such as money is malingering, not a mental disorder. Look for an outside reward such as money, a certificate or avoiding court."),
        it("An undertrial reports voices only when court dates near, none on the ward", "Symptoms tied to avoiding a legal outcome suggest malingering. Look for an outside reward such as money, a certificate or avoiding court."),
        it("A worker on paid injury leave limps at the clinic but plays cricket the same day", "Symptoms that vanish when unobserved, with a reward in view, fit malingering. Look for an outside reward such as money, a certificate or avoiding court."),
        it("A man wants a certificate of unfitness to avoid a transfer and gives inconsistent stories", "An outside goal with inconsistent symptoms suggests malingering. Look for an outside reward such as money, a certificate or avoiding court."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR (functional neurological symptom disorder, panic disorder, factitious disorder, malingering)"],
  },
  {
    id: "sb-67",
    title: "Confused older adults",
    topic: "neurocognitive",
    difficulty: 2,
    module: "neurocognitive",
    objective: "Sort older patients into delirium, Alzheimer's, Lewy body dementia or depression.",
    exams: exams("core"),
    groups: [
      { dx: "delirium", threshold: null, items: [
        it("Mr Tiwari, 78: clear yesterday, muddled today with a urine infection", "Sudden change with a medical cause is delirium. Look for a sudden start, poor attention and a swing across the day."),
        it("Mrs Bose, 82: drowsy and inattentive after a new sleeping tablet", "A new drug causing sudden inattention fits delirium. Look for a sudden start, poor attention and a swing across the day."),
        it("Mr Reddy, 81: worse at night, picks at the bedsheet after hip surgery", "Fluctuation and inattention after surgery point to delirium. Look for a sudden start, poor attention and a swing across the day."),
        it("Mrs Khan, 75: confused for two days with low sodium", "A metabolic cause with acute confusion is delirium. Look for a sudden start, poor attention and a swing across the day."),
      ] },
      { dx: "alzheimers", threshold: null, items: [
        it("Mrs Kamalamma, 74: slow memory loss over two years, got lost coming from the temple", "Gradual, progressive memory loss is typical of Alzheimer's disease. Look for slow, steady memory loss over years that cues do not fix."),
        it("Mr Iyer, 80: repeats questions, recall does not improve with cues", "Storage failure that cues do not fix fits Alzheimer's. Look for slow, steady memory loss over years that cues do not fix."),
        it("Mrs Shah, 77: forgets recent events but tells old stories well", "Recent memory goes first in Alzheimer's. Look for slow, steady memory loss over years that cues do not fix."),
        it("Mr Nair, 79: word-finding trouble and lost bills over several years", "Slow decline in memory and daily tasks fits Alzheimer's. Look for slow, steady memory loss over years that cues do not fix."),
      ] },
      { dx: "lewy-ncd", threshold: null, items: [
        it("Mrs Pinto, 80: sees small children in the room, stiff arms, alertness swings daily", "Visual hallucinations, parkinsonism and fluctuation are core Lewy body features. Look for fluctuation, visual hallucinations and stiffness."),
        it("Mr Ghosh, 76: acts out dreams at night for years, now forgetful", "REM sleep behaviour disorder often precedes Lewy body dementia. Look for fluctuation, visual hallucinations and stiffness."),
        it("Mrs Rao, 78: became rigid and confused after a small dose of haloperidol", "Severe sensitivity to antipsychotics is a warning sign of Lewy body dementia. Look for fluctuation, visual hallucinations and stiffness."),
        it("Mr Paul, 74: good days and blank days, sees a dog that is not there", "Marked fluctuation with well-formed visual hallucinations fits Lewy body dementia. Look for fluctuation, visual hallucinations and stiffness."),
      ] },
      { dx: "mdd", threshold: null, items: [
        it("Mrs Iyer, 68: memory 'gone' since her husband's anniversary; 'I don't know' answers", "Quick onset with low mood and poor effort suggests depression with cognitive symptoms. Look for low mood or lost interest most days, with guilt, sleep and appetite change."),
        it("Mr Patel, 72: slowed, guilty, weight loss; recall improves with cues", "Retrieval that improves with cues and depressive features point to depression. Look for low mood or lost interest most days, with guilt, sleep and appetite change."),
        it("Mrs Das, 70: says she is a burden, wakes at 4 am, complains loudly about her memory", "Complaining about memory and depressive symptoms favour depression over dementia. Look for low mood or lost interest most days, with guilt, sleep and appetite change."),
        it("Mr Rao, 75: stopped his walks and reading, memory poor only when low", "Memory that tracks mood suggests depression. Look for low mood or lost interest most days, with guilt, sleep and appetite change."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR (delirium, major neurocognitive disorder due to Alzheimer's disease and Lewy bodies, MDD)"],
  },
  {
    id: "sb-68",
    title: "The child who struggles in class",
    topic: "child",
    difficulty: 2,
    module: "child",
    objective: "Sort children struggling at school into ADHD, a learning disorder, autism or separation anxiety.",
    exams: exams("core"),
    groups: [
      { dx: "adhd", threshold: null, items: [
        it("Rohan, 8: leaves his seat in every lesson and at home, cannot wait his turn in games", "Hyperactivity and impulsivity across settings since early childhood fit ADHD. Look for the same problems in more than one setting since early childhood."),
        it("Tara, 10: loses books daily, daydreams at home and school, reads at class level one to one", "Inattention across settings with intact reading points to ADHD. Look for the same problems in more than one setting since early childhood."),
        it("Aman, 9: blurts answers, interrupts at weddings and in class", "Impulsivity in more than one setting fits ADHD. Look for the same problems in more than one setting since early childhood."),
        it("Zoya, 7: runs about in the clinic, the temple and the classroom", "Restlessness everywhere, not only at school, supports ADHD. Look for the same problems in more than one setting since early childhood."),
      ] },
      { dx: "sld", threshold: null, items: [
        it("Aarav, 9: reads far below class level, oral maths is good, IQ average", "A specific skill far below ability is a learning disorder. Look for one skill far below ability, with good skills elsewhere."),
        it("Ishita, 11: writing full of reversed letters and spelling errors, bright in discussions", "Spelling and writing well below ability fit a specific learning disorder. Look for one skill far below ability, with good skills elsewhere."),
        it("Kunal, 10: cannot do sums on paper, explains science well aloud", "Difficulty limited to maths with good other abilities suggests a learning disorder in maths. Look for one skill far below ability, with good skills elsewhere."),
        it("Meenu, 8: 'inattentive' only in reading period, focused in art and games", "Inattention limited to reading tasks points to a reading difficulty, not ADHD. Look for one skill far below ability, with good skills elsewhere."),
      ] },
      { dx: "autism", threshold: null, items: [
        it("Vihaan, 6: does not join group play, lines up crayons, upset if the timetable changes", "Social difficulty with sameness and routines fits autism. Look for social communication differences with routines or sensory sensitivity."),
        it("Anya, 9: talks only about trains, takes jokes literally, covers ears in assembly", "Narrow interests, literal language and sensory sensitivity suggest autism. Look for social communication differences with routines or sensory sensitivity."),
        it("Dev, 7: does not look when called, flaps hands when excited", "Not responding to name and repetitive movements are autism signs. Look for social communication differences with routines or sensory sensitivity."),
        it("Rhea, 10: knows every planet but has no friends and misreads faces", "Strong interests with social communication difficulty fit autism. Look for social communication differences with routines or sensory sensitivity."),
      ] },
      { dx: "separation-anxiety", threshold: null, items: [
        it("Ishaan, 11: stomach aches every school morning, fears his mother will have an accident", "Fear of harm to a parent with school-day symptoms fits separation anxiety. Look for fear of harm to or loss of a caregiver when apart."),
        it("Ananya, 10: cries at the gate since her father moved to Dubai, fine on Sundays", "Distress at separation after a family change suggests separation anxiety. Look for fear of harm to or loss of a caregiver when apart."),
        it("Riya, 7: will not sleep alone or go to a friend's house", "Refusing to be apart from caregivers is separation anxiety. Look for fear of harm to or loss of a caregiver when apart."),
        it("Sameer, 9: phones his mother from school many times a day", "Repeated checking on a parent's safety fits separation anxiety. Look for fear of harm to or loss of a caregiver when apart."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR (ADHD, specific learning disorder, autism spectrum disorder, separation anxiety disorder)"],
  },
  {
    id: "sb-69",
    title: "Worried about the body",
    topic: "somatic",
    difficulty: 3,
    module: "more-disorders",
    objective: "Sort body worries into illness anxiety, somatic symptom disorder, body dysmorphic disorder or Dhat syndrome.",
    exams: exams("clin"),
    groups: [
      { dx: "illness-anxiety", threshold: null, items: [
        it("Sunanda, 52: no real symptoms, but sure she has cancer, checks online nightly", "Fear of a serious illness with few or no symptoms is illness anxiety. Look for fear of disease with few or no symptoms."),
        it("Ajay, 35: healthy, has had five scans for brain tumour fear this year", "Repeated reassurance-seeking with minimal symptoms fits illness anxiety. Look for fear of disease with few or no symptoms."),
        it("Nisha, 29: avoids hospitals entirely in case she learns she has HIV", "Avoidance is the other face of illness anxiety. Look for fear of disease with few or no symptoms."),
        it("Ramesh, 44: takes his pulse many times a day, fearing a heart attack, tests normal", "Health checking with no symptoms to speak of suggests illness anxiety. Look for fear of disease with few or no symptoms."),
      ] },
      { dx: "somatic-symptom", threshold: null, items: [
        it("Kamla, 48: real back pain for years, spends all day thinking about it, stopped work", "Distressing symptoms with excessive thoughts and time spent fit somatic symptom disorder. Look for real symptoms with too much worry, time and behaviour around them."),
        it("Sunil, 40: daily headaches he feels are dangerous despite clear tests, many doctor visits", "Symptoms plus excessive worry and behaviour about them fit somatic symptom disorder. Look for real symptoms with too much worry, time and behaviour around them."),
        it("Leela, 55: pain in many places, her whole life revolves around it", "Persistent symptoms with disproportionate preoccupation define the disorder. Look for real symptoms with too much worry, time and behaviour around them."),
        it("Hari, 36: abdominal pain after a stomach bug, now checks his stools daily and avoids food", "A real symptom with excessive response is somatic symptom disorder. Look for real symptoms with too much worry, time and behaviour around them."),
      ] },
      { dx: "bdd", threshold: null, items: [
        it("Karthik, 24: wants a third nose operation, checks mirrors four hours a day", "Preoccupation with a defect others cannot see, with checking, is BDD. Look for preoccupation with a flaw others cannot see, with checking or hiding."),
        it("Simran, 19: hides her 'huge' jaw under a scarf, surgeons see nothing wrong", "Concern about a slight or invisible flaw with hiding fits BDD. Look for preoccupation with a flaw others cannot see, with checking or hiding."),
        it("Aditya, 22: feels his muscles are too small though he is very muscular", "Muscle dysmorphia is a form of BDD. Look for preoccupation with a flaw others cannot see, with checking or hiding."),
        it("Pallavi, 27: takes hundreds of selfies to check her skin, avoids parties", "Repeated checking and avoidance about appearance fit BDD. Look for preoccupation with a flaw others cannot see, with checking or hiding."),
      ] },
      { dx: "dhat", threshold: null, items: [
        it("Suresh, 21: weak and tired, sure he is losing semen in his urine", "Worry about semen loss with weakness is Dhat syndrome, described in South Asia. Look for worry about semen loss, with weakness, often with anxiety or low mood."),
        it("Mohan, 24: blames night emissions for his poor memory and fatigue", "Attributing weakness to semen loss is the core belief of Dhat. Look for worry about semen loss, with weakness, often with anxiety or low mood."),
        it("Ravi, 19: anxious and low, sees a white discharge as 'vital fluid' draining", "Dhat often comes with anxiety or depression, which should be treated. Look for worry about semen loss, with weakness, often with anxiety or low mood."),
        it("Ajit, 26: visits many unqualified healers for 'semen weakness' before his wedding", "Seeking cures for semen loss before marriage is a common Dhat presentation. Look for worry about semen loss, with weakness, often with anxiety or low mood."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR (illness anxiety, somatic symptom disorder, BDD, cultural concepts of distress)"],
  },
  {
    id: "sb-70",
    title: "After the worst day",
    topic: "trauma",
    difficulty: 3,
    module: "trauma",
    objective: "Sort reactions to trauma and loss by timing and pattern: acute stress, PTSD, complex PTSD and prolonged grief.",
    exams: exams("clin"),
    groups: [
      { dx: "acute-stress", threshold: null, items: [
        it("Ramesh: eight days after a bus crash, nightmares and flashbacks", "Trauma symptoms from three days to a month after the event are acute stress disorder. Look for timing: from three days to a month after the event."),
        it("Sita: a week after a flood, numb, feels unreal, startles at rain", "Dissociation and arousal within the first month fit acute stress disorder. Look for timing: from three days to a month after the event."),
        it("Ali: ten days after an assault, avoids the street and cannot sleep", "Avoidance and arousal soon after trauma suggest acute stress disorder. Look for timing: from three days to a month after the event."),
        it("Geeta: two weeks after a fire, cannot stop seeing the flames", "Intrusions within a month of the event fit acute stress disorder. Look for timing: from three days to a month after the event."),
      ] },
      { dx: "ptsd", threshold: null, items: [
        it("Ramesh: five months after the crash, still avoids buses and has nightmares", "Symptoms lasting more than a month after a trauma fit PTSD. Look for timing: symptoms lasting more than a month after the event."),
        it("Arvind: a year after a robbery at gunpoint, startles at bikes behind him", "Persistent arousal and avoidance long after a single trauma is PTSD. Look for timing: symptoms lasting more than a month after the event."),
        it("Neelam: six months after an earthquake, flashbacks and guilt about her neighbour", "Intrusions with negative beliefs over months fit PTSD. Look for timing: symptoms lasting more than a month after the event."),
        it("Vijay: soldier, six months back from duty, cannot sit with his back to a door", "Hypervigilance after combat trauma fits PTSD. Look for timing: symptoms lasting more than a month after the event."),
      ] },
      { dx: "cptsd", threshold: null, items: [
        it("Radha: years of abuse as a child; flashbacks, feels worthless, cannot trust anyone", "PTSD symptoms plus lasting problems with self-worth, emotion and relationships after prolonged trauma fit complex PTSD. Look for prolonged trauma plus lasting problems with self-worth, emotion and relationships."),
        it("Salim: trafficked for years; now numb, explosive anger and deep shame", "Prolonged, inescapable trauma with emotional and self-image problems suggests complex PTSD. Look for prolonged trauma plus lasting problems with self-worth, emotion and relationships."),
        it("Leela: long domestic violence; nightmares and 'I am broken'", "Repeated trauma with a damaged sense of self fits complex PTSD. Look for prolonged trauma plus lasting problems with self-worth, emotion and relationships."),
        it("Manoj: years in a violent hostel as a child; nightmares, deep shame, cannot keep relationships", "Prolonged trauma with relational problems points to complex PTSD. Look for prolonged trauma plus lasting problems with self-worth, emotion and relationships."),
      ] },
      { dx: "prolonged-grief", threshold: null, items: [
        it("Kavitha: 18 months after her sister's death, daily longing, sets two plates", "Intense longing beyond a year, beyond cultural norms, fits prolonged grief disorder. Look for a death more than a year ago and longing beyond cultural norms."),
        it("Suresh: two years after his son died, cannot accept it, avoids his room", "Disbelief and avoidance long after a death fit prolonged grief. Look for a death more than a year ago and longing beyond cultural norms."),
        it("Anu: feels part of her died with her husband 14 months ago, cannot plan anything", "Identity disruption and loss of meaning after a year suggest prolonged grief. Look for a death more than a year ago and longing beyond cultural norms."),
        it("Mr Sen: a year after his wife died, preoccupied with her daily, life empty", "Preoccupation and emptiness persisting past a year fit prolonged grief. Look for a death more than a year ago and longing beyond cultural norms."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR (acute stress disorder, PTSD, prolonged grief disorder)", "ICD-11 (complex PTSD)"],
  },
  {
    id: "sb-71",
    title: "Side effects to raise today",
    topic: "pharmacology",
    difficulty: 3,
    module: "medicine-profiles",
    objective: "Recognise serious medicine reactions a psychologist must raise with the psychiatrist the same day.",
    exams: exams("clin"),
    groups: [
      { dx: "akathisia", threshold: null, items: [
        it("Aman, 19: cannot sit still and paces a week after starting an antipsychotic", "Inner restlessness soon after an antipsychotic is akathisia. It is distressing and can raise suicide risk."),
        it("Sunita: says she feels 'jumpy inside' and keeps shifting her legs in session", "Subjective restlessness with movement fits akathisia. Raise it with the psychiatrist the same day; the dose or medicine may need review."),
        it("Rahul: new restlessness after his antipsychotic dose went up", "Akathisia often follows a dose increase. Raise it with the psychiatrist the same day; the dose or medicine may need review."),
        it("Mina: rocks from foot to foot while standing, distressed, on a new antipsychotic", "Rocking and distress on a dopamine blocker suggest akathisia. Raise it with the psychiatrist the same day; the dose or medicine may need review."),
      ] },
      { dx: "nms", threshold: null, items: [
        it("Mr Kumar: day 4 of haloperidol, fever, rigid limbs, confusion", "Fever, rigidity and confusion on an antipsychotic suggest NMS, an emergency. Raise it at once: this is a medical emergency and the antipsychotic is usually stopped."),
        it("A man on a depot injection: high temperature, sweating, very high CK", "Raised CK with fever and autonomic upset fits NMS. Raise it at once: this is a medical emergency and the antipsychotic is usually stopped."),
        it("A woman whose antipsychotic was raised fast: stiff as a board and drowsy", "Lead-pipe rigidity and reduced consciousness point to NMS. Raise it at once: this is a medical emergency and the antipsychotic is usually stopped."),
        it("An older man on two antipsychotics: fluctuating BP, fever, mute", "Autonomic instability with fever on antipsychotics suggests NMS. Raise it at once: this is a medical emergency and the antipsychotic is usually stopped."),
      ] },
      { dx: "serotonin-syndrome", threshold: null, items: [
        it("Within hours of adding tramadol to an SSRI: shivering, jerky reflexes, agitation", "Rapid onset with clonus after combining serotonergic drugs is serotonin syndrome. Raise it at once: this is a medical emergency, often after a new serotonin drug."),
        it("A woman on two antidepressants: sweating, dilated pupils, twitching legs", "Neuromuscular twitching and autonomic signs fit serotonin syndrome. Raise it at once: this is a medical emergency, often after a new serotonin drug."),
        it("After an SSRI overdose: fast heart, diarrhoea, muscle jerks", "Clonus with gut and autonomic signs suggests serotonin syndrome. Raise it at once: this is a medical emergency, often after a new serotonin drug."),
        it("A man who added a cough syrup with dextromethorphan to his SSRI: restless and hot", "Dextromethorphan with an SSRI can trigger serotonin syndrome. Raise it at once: this is a medical emergency, often after a new serotonin drug."),
      ] },
      { dx: "lithium-toxicity", threshold: null, items: [
        it("Mr Rao, 61, on lithium: coarse tremor and vomiting after diarrhoea", "Dehydration raises lithium levels; coarse tremor and vomiting suggest toxicity. Raise it at once: a lithium level and kidney tests are needed today."),
        it("A woman on lithium who started ibuprofen: unsteady and slurring", "NSAIDs raise lithium; ataxia and slurring suggest toxicity. Raise it at once: a lithium level and kidney tests are needed today."),
        it("An older man on lithium: confused after a fever with little water", "Fever and low intake raise lithium levels in older people. Raise it at once: a lithium level and kidney tests are needed today."),
        it("A patient on lithium: drowsy, twitching, with reduced kidney function", "Reduced kidney clearance can lead to toxicity with neurological signs. Raise it at once: a lithium level and kidney tests are needed today."),
      ] },
    ],
    thresholds: null,
    refs: ["Prescribing guidance on serious reactions (admin reference only)"],
  },
];
