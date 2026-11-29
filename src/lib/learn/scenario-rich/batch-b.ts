import type { Scenario } from "../scenarios";
import { rich } from "./make";

/** Deep cases, batch B. */
export const RICH_B: Scenario[] = [
  rich("wy-g029", {
    setting: "You are a counselling psychologist in a college counselling centre in Bengaluru.",
    present: "Amit, 24, an MBA student, alone with you for his fourth session. His roommate walked him to the door.",
    history: "He has had low mood for four months since failing a placement interview. He has missed two weeks of classes. He has said he has no thoughts of suicide, which you checked last week. You had depression yourself as a student and recovered well. He does not know this.",
    collateral: "His roommate told the receptionist, “He sleeps all day and says nothing will change.”",
    observed: "He slumps in the chair, speaks slowly and keeps checking his phone.",
    culture: "In his family, needing therapy is seen as weakness, and he has told his parents he is 'just tired'.",
    beats: [
      {
        says: "“Nobody ever really gets better from this. You wouldn't understand.”",
        hints: [
          "Think about whose story the session is for, and when sharing your own helps.",
          "Self-disclosure helps only if it is brief and turns the focus straight back to him. A long story makes you the subject.",
          "The best choice offers short, general hope and then asks about his fear.",
        ],
        choices: [
          ["b", "Say briefly that many people do recover, then ask what he is most afraid of", "He talks about fearing he will fail again and disappoint his father.", "Short, honest hope keeps the focus on him and opens up the belief that drives his hopelessness."],
          ["p", "Tell him your full story of depression and recovery so he sees that it is possible", "He starts asking about your treatment instead of talking about his own.", "A long personal story makes you the subject of his session and can leave him comparing himself with you."],
          ["h", "Say you know exactly how he feels, because you had depression too as a student", "He feels you have assumed his experience and goes quiet.", "No one knows exactly how another feels. Claiming it closes the conversation he needs."],
          ["a", "Say that you have seen many students recover, and ask what makes him sure he will not", "He lists his failures; you work on the evidence for and against together.", "A reasonable way in, but it skips his fear and goes straight to debating his belief."],
          ["p", "Show him research figures on recovery rates from depression in young adults", "He nods politely and the hopelessness stays.", "Facts can help a little, but they do not touch his hopelessness. Ask about his fear first."],
        ],
      },
    ],
    concept: "Therapeutic self-disclosure",
    point: "Share about yourself only when it clearly helps the client, keep it short, and bring the focus straight back to them.",
    errors: ["Long personal stories.", "Claiming to know exactly how the client feels.", "Using disclosure to meet your own needs."],
    debrief: "The pull to share your own recovery is strong because it is true and hopeful. But the session belongs to him. A brief, general message of hope does the same work without making you the subject, and the follow-up question about his fear moves the work forward. Hopelessness is also a risk factor, so keep checking his safety even though he denied suicidal thoughts last week.",
  }),

  rich("wy-r048", {
    setting: "You are a psychology trainee in a hospital OPD in Siliguri, near the border with Nepal and Bangladesh.",
    present: "A girl of about 14 and a man in his forties who says he is her 'uncle'. A female staff nurse is at the next desk.",
    history: "They came for her headaches. He says they arrived from a village 'far away' two days ago, and that she is going to 'work in a house' in a big city next week. There is no school record or ID with her.",
    collateral: "The man answers every question for her and says, “Her parents are poor. I am helping them.” He cannot name her school.",
    observed: "She keeps her eyes down and does not speak. Her clothes are new, but her slippers are worn through. She flinches when he puts a hand on her shoulder.",
    culture: "Girls from poor families are often sent to cities for domestic work. Border districts are known routes for trafficking.",
    beats: [
      {
        says: "The man says, “Just give her some tablets. We have a train to catch.”",
        hints: [
          "Think about the child's safety, not only her headache.",
          "A child who cannot speak for herself, travelling for 'work' with a man doing all the talking: these are warning signs of trafficking.",
          "The best choice sees her alone and brings in child protection services now.",
        ],
        choices: [
          ["b", "Find a reason to see her alone with the female nurse, and call Childline 1098 or the police", "Alone, she says she does not know the man. Services step in before the train leaves.", "Seeing her away from him lets her speak, and child protection must act before she leaves the hospital."],
          ["h", "Treat the headache and let them go, since what happens after the clinic is not your business", "She boards the train.", "You may have let a trafficked child go. Child labour and trafficking are crimes you must act on."],
          ["p", "Ask the man for her parents' phone number so that you can check she is allowed to travel", "He gives a number that is switched off.", "Checking the story with the suspected trafficker alone does not protect her and may warn him."],
          ["p", "Note your worry in the file and tell your supervisor after the clinic is over", "By then they have gone.", "Telling your supervisor is right, but after the clinic it is too late. Act now."],
          ["a", "Tell your supervisor now and ask the hospital security to keep them waiting while you decide", "Your supervisor calls Childline and the police, who arrive within the hour.", "Escalating now is right, but the girl has not yet been seen alone, and the call to Childline is the key step."],
        ],
      },
    ],
    concept: "Recognising trafficking",
    point: "A child who does not speak, an adult who answers for her, and travel for 'work' are warning signs. See the child alone and call Childline 1098 or the police.",
    errors: ["Treating only the physical complaint.", "Checking the story with the suspected trafficker.", "Waiting until after the visit to act."],
    debrief: "Many small signs add up: no ID, no school, an 'uncle' who cannot name her school, a child who flinches and does not speak, and a planned trip for 'work' from a border district. You do not need proof to act; you need reasonable concern. Seeing her alone with a female staff member, and calling Childline 1098 or the police before they leave, is what protects her. Her age is uncertain, and children under 14 cannot legally be employed at all, so a planned trip for work needs checking by child protection, not by you.",
  }),

  rich("wy-l057", {
    setting: "You are a psychology trainee on an inpatient psychiatry ward in Pune, working with the treating team.",
    present: "Vikas, 32, his mother at visiting time, a staff nurse, and the registrar.",
    history: "Vikas has schizophrenia. He was admitted two weeks ago under supported admission after he stopped eating, believing his food was poisoned. He has improved but still refuses food from the ward kitchen. He has appealed to the Mental Health Review Board.",
    collateral: "His mother says, “At home he will stop the tablets again. Last time he did not eat for a week.” Vikas says he is well and wants to go home.",
    observed: "He is polite, eats only sealed biscuits, and says the kitchen staff 'have instructions'. He follows the appeal process carefully.",
    culture: "His family worries that a Board hearing will become a public matter and bring shame.",
    beats: [
      {
        says: "A nurse says, “Tell him to drop the appeal. It just creates work.”",
        hints: [
          "Think about the patient's rights under the Mental Healthcare Act.",
          "A review by the Board is his right. The team's job is to give the Board clear, honest information.",
          "The best choice prepares a clear account and supports his right to be heard.",
        ],
        choices: [
          ["b", "Help the team write a clear account of why he meets the criteria, and help him put his case", "The Board hears both sides and decides fairly.", "Supporting the review protects his rights, and a clear account helps the Board decide on facts."],
          ["h", "Tell him the appeal will make the team angry with him and could keep him in hospital for longer", "He withdraws the appeal in fear.", "Pressuring a patient to drop an appeal breaches his rights under the Act."],
          ["p", "Tell him the Board rarely agrees with patients like him, so there is little point in it", "He loses hope and stops engaging with the team.", "He has a right to a fair review. Discouraging it, even kindly, undermines that right."],
          ["a", "Leave the hearing to the doctors, but tell Vikas how the Board works and who can help him", "He feels informed, though your notes on his eating never reach the Board.", "Explaining his rights is good, but your observations about his eating could help the Board too."],
          ["p", "Tell his mother she can stop the appeal for him, since she is his nominated representative", "She tries, and Vikas feels betrayed by both of you.", "A nominated representative supports him; she cannot simply withdraw his own appeal against his wishes."],
        ],
      },
    ],
    concept: "Mental Health Review Board",
    point: "Patients admitted under the Mental Healthcare Act have the right to have their admission reviewed by the Board. The team supports that right and gives clear information.",
    errors: ["Discouraging appeals.", "Seeing the review as a nuisance.", "Not helping the patient put his case."],
    debrief: "The team believes he still needs care, and it may be right: he still refuses ward food because of a belief it is poisoned. But that is for the Board to weigh. The team's job is an honest, clear account, including observations like his eating, and making sure he is heard. Rights are not a nuisance; they are what makes care without consent legitimate.",
  }),

  rich("wy-l045", {
    setting: "You are a psychology trainee in a community mental health clinic in Lucknow.",
    present: "Mohan, 45, a tailor, alone with you after his review with the psychiatrist.",
    history: "He has bipolar disorder and has been well on treatment for two years, working full time. His father died last year without a written will. His elder brother is now handling the family land.",
    collateral: "Mohan shows you a message from his brother: “A mad man cannot hold land. Sign your share over to me.”",
    observed: "He is calm, well kempt and clear, with no signs of a mood episode. He is worried and keeps turning his phone over in his hands.",
    culture: "Mental illness is often used in family disputes to deny people property or marriage rights.",
    beats: [
      {
        says: "“Can my brother really take my share because of my illness?”",
        hints: [
          "Think about what is within your role, and who can give the right help.",
          "Legal advice is outside a psychologist's scope, but people with mental illness have a right to free legal aid under the Act.",
          "The best choice links him with free legal aid and supports him emotionally.",
        ],
        choices: [
          ["b", "Explain that he has a right to free legal aid, and help him contact the legal services authority", "He gets free legal help and keeps his share.", "Linking him with the right service protects his rights without you giving legal advice you are not trained for."],
          ["h", "Tell him what you think inheritance law says and exactly what he should do next with his brother", "Your advice turns out to be wrong and he loses time.", "Legal advice is outside your role. A confident wrong answer can cost him his land."],
          ["p", "Tell him it is a family matter that he should settle quietly with his brother", "He gives in and signs.", "Calling a rights issue a family matter leaves him unprotected."],
          ["a", "Tell the psychiatrist about the message, so that the team can note he is well and help him find support", "The psychiatrist documents his wellness and refers him to legal aid.", "Bringing in the team helps, but he can be told about free legal aid today."],
          ["p", "Write him a letter saying he is mentally fit, so that he can show it to his brother", "His brother says a trainee's letter means nothing.", "A fitness letter is not yours to give and does not settle a legal question. He needs legal help."],
        ],
      },
    ],
    concept: "Right to legal aid",
    point: "The Mental Healthcare Act 2017 gives people with mental illness the right to free legal aid. Link them with legal services rather than giving legal advice yourself.",
    errors: ["Giving legal advice.", "Calling rights issues 'family matters'.", "Writing letters outside your assessment."],
    debrief: "A diagnosis of bipolar disorder does not remove anyone's right to inherit, and Mohan has been well for two years. Your role is not to argue the law but to connect him with free legal aid, which the Act guarantees, and to support him through a stressful dispute. Stress and sleep loss can trigger relapse, so keep an eye on his mood and tell the psychiatrist if it shifts.",
  }),

  rich("wy-g003", {
    setting: "You are a psychology trainee in a child guidance clinic in Ahmedabad.",
    present: "Dev, 9, and his parents, at the end of their sixth session for ADHD.",
    history: "Dev has improved at school with a behaviour plan and classroom changes. It is the week before Diwali. The clinic has no written gift policy, but staff usually share festival sweets.",
    collateral: "His mother says, “The teacher says he sits for a whole period now. We are so happy.”",
    observed: "The box is a standard sweet shop box. Dev is bouncing with excitement and wants to hand it over himself.",
    culture: "Offering sweets at Diwali is an ordinary courtesy in Gujarat; refusing can be taken as an insult.",
    beats: [
      {
        says: "His mother hands you a box of kaju katli: “For all of you at the clinic. Happy Diwali!”",
        hints: [
          "Think about culture, the size of the gift and who it is meant for.",
          "Small festival sweets for the whole clinic are an ordinary courtesy in India; refusing can offend.",
          "The best choice accepts warmly and shares it openly with the team.",
        ],
        choices: [
          ["b", "Thank them warmly, let Dev hand it over, and share the sweets with the whole team", "The family feels their custom is respected.", "Small festival sweets shared openly are a courtesy, not a bribe, and accepting them warmly helps the relationship."],
          ["h", "Return the box politely and explain that clinic staff cannot accept anything from families", "The parents feel insulted on a festival day and become cold in sessions.", "Refusing a small customary gift causes needless offence and can damage the working relationship."],
          ["p", "Take the box home for yourself and do not mention it to the rest of the team", "No harm is visible, but a gift meant for the clinic is now personal.", "A gift for the team taken privately becomes a personal gift. Share it openly."],
          ["a", "Accept it with thanks, then mention it to your supervisor so it is recorded", "Your supervisor smiles and says to share it.", "Telling your supervisor is careful and fine, but small shared sweets do not need special handling."],
          ["p", "Accept it, then ask your supervisor whether you ought to return it to the family next week", "Returning it later would hurt more.", "If you would never return it, asking whether to do so only creates a problem. Small shared sweets are fine."],
        ],
      },
    ],
    concept: "Gifts in therapy",
    point: "Small, customary gifts shared openly are usually fine. Larger or personal gifts, or gifts that seem to ask for something, need careful thought and supervision.",
    errors: ["Refusing every gift and causing offence.", "Keeping a team gift for yourself.", "Accepting valuable personal gifts."],
    debrief: "Gift decisions turn on size, timing, who it is for and what it might mean. A box of sweets for the whole clinic at Diwali is small, customary and open, so it is simply accepted and shared. Letting Dev hand it over matters too: it celebrates his progress. A gold coin, cash or a personal gift would be different and would need supervision.",
  }),

  rich("wy-r047", {
    setting: "You are the hostel counsellor at a medical college in Manipal. The college psychiatrist sees students the same day if asked.",
    present: "Shreya, 20, a second-year student, in your office. Her roommate waits outside.",
    history: "Last night at 1 am her roommate found her with a dupatta tied round her neck to the ceiling fan hook. Shreya took it off when the roommate came in. She failed an internal exam two weeks ago.",
    collateral: "The roommate says, “She has been giving away her books and said sorry to me for no reason last week.”",
    observed: "This morning she is calm, neatly dressed, and attending classes. She smiles a lot and says she slept well.",
    culture: "Students fear that being seen as mentally unwell will end their medical career, and hostels have strict rules.",
    beats: [
      {
        says: "“It was nothing. I just wanted to see how it felt.”",
        hints: [
          "Think about what last night's act tells you about risk.",
          "Trying out a method, even 'out of curiosity', is a rehearsal and a strong warning sign.",
          "The best choice assesses her risk now and gets a psychiatric review today.",
        ],
        choices: [
          ["b", "Tell her you are glad she is safe, assess her risk now, and arrange a psychiatric review today", "She admits she has been planning for weeks.", "Rehearsal, giving things away and sudden calm all point to high risk. Same-day review gets her help in time."],
          ["p", "Accept her explanation, advise rest, and ask her to call you if she starts to feel low", "That weekend she tries again.", "Testing a ligature is a serious warning sign. Waiting for her to call under-calls the risk."],
          ["h", "Report her to the college for breaking hostel rules about safety in the rooms", "She is suspended, goes home alone and is admitted after an attempt.", "Disciplinary action punishes distress and raises the risk."],
          ["p", "Ask her roommate to keep an eye on her and tell you at once if anything happens", "The roommate cannot stay awake every night.", "A roommate cannot carry this risk. Assessment and a review are needed today."],
          ["p", "Assess her risk carefully now, then book her with the college psychiatrist for tomorrow morning", "She is seen the next day, but spends one more night alone.", "Assessing now is right, but waiting a night under-calls the risk. Rehearsal with these signs needs review today."],
        ],
      },
    ],
    concept: "Rehearsal is a red flag",
    point: "Trying out a method, even briefly, is a sign of planning. Assess risk directly and arrange urgent review the same day.",
    errors: ["Accepting 'just curious'.", "Treating it as misconduct.", "Handing the risk to peers."],
    debrief: "Three warning signs sit together here: a rehearsal with a ligature, giving away possessions with unexplained apologies, and a sudden calm two weeks after failing an exam. Any one would need asking about; all three mean high risk. Her calm today is not reassurance. Same-day psychiatric review, removing means, and a plan for tonight are needed, while keeping her trust by explaining why.",
  }),

  rich("wy-a052", {
    setting: "You are a psychology trainee in a paediatric OPD in Chennai, seeing referrals from the paediatrician.",
    present: "Mira, 8, and her mother. Her father dropped them off and is waiting in the car.",
    history: "Mira has had stomach aches most school mornings for two months. Blood tests, stool tests and an ultrasound are normal. The aches are rare at weekends and in holidays.",
    collateral: "Her mother says, “She worries a lot. I don't know why. Her father and I are busy with work.” She looks tired and does most of the talking.",
    observed: "Mira sits holding a soft toy and watches you closely. She looks at her mother before answering any question.",
    culture: "Children are often not asked directly in clinics; adults speak for them. The family speaks Tamil at home.",
    beats: [
      {
        says: "Her mother says, “She worries a lot. I don't know why.”",
        hints: [
          "Think about whose account you have, and whose you are missing.",
          "Children can tell you what frightens them if you use ways that suit their age.",
          "The best choice asks Mira herself, using drawing or simple words.",
        ],
        choices: [
          ["b", "Use drawing or simple Tamil words to ask Mira what worries her, and see her alone", "She draws her parents shouting at night.", "Children can tell you their fears with tools that suit their age, and seeing her alone lets her say it."],
          ["h", "Ask only the mother, since children of eight cannot really describe their own worries", "You hear the mother's view but never Mira's.", "Young children are the best source on their own fears. Leaving her out misses the cause."],
          ["a", "Give the mother a child anxiety questionnaire to fill in at home and bring back next week", "The score is high, but you still do not know why.", "A questionnaire is useful, but Mira's own voice matters most."],
          ["p", "Ask Mira in front of her mother, 'Why do you worry so much? What is the matter with you?'", "She looks at her mother and says 'nothing'.", "A direct 'why' in front of a parent is hard for a child to answer. Use play and simple words."],
          ["p", "Reassure them that the tests are normal and that she will grow out of the stomach aches", "The aches go on, and she starts missing school.", "Normal tests do not mean nothing is wrong. School-morning aches point to worry that needs exploring."],
        ],
      },
    ],
    concept: "Assessing children directly",
    point: "Children are the best source on their own fears. Use drawing, play and simple questions, and see them alone when it is safe.",
    errors: ["Talking only to the parent.", "Asking 'why' questions.", "Relying only on questionnaires."],
    debrief: "The pattern is the clue: stomach aches on school mornings, not at weekends, with normal tests, suggests worry. But worry about what? Only Mira knows. Drawing gave her a way to show what she could not say: conflict at home. That changes the plan from 'anxiety tips' to family work. If a drawing or story ever suggests violence or abuse, safety questions come next.",
  }),

  rich("wy-t031", {
    setting: "You are a psychology trainee in an early psychosis team in Pune.",
    present: "Rohan's mother, on the phone with you. Rohan, 19, is at home in his room.",
    history: "Rohan was admitted for three weeks for his first episode of psychosis and discharged a week ago on medicine. He has missed his first follow-up and is not answering calls. He was in his first year of engineering.",
    collateral: "His mother says he stays in his room, is taking tablets 'sometimes', and calls the team 'the people who locked me up'.",
    observed: "On the phone she sounds exhausted. In the background you hear him shouting that no one should come.",
    culture: "The family worries about neighbours finding out and has told relatives he has 'typhoid'.",
    beats: [
      {
        says: "His mother asks, “Should we just wait until he is ready to come?”",
        hints: [
          "Think about the first months after a first episode and what makes young people stay in care.",
          "Early, flexible care cuts relapse; waiting usually means losing him. Families are key.",
          "The best choice offers youth-friendly early intervention, flexibly, with his family.",
        ],
        choices: [
          ["b", "Offer flexible contact: a home visit or a meeting where he chooses, with his family involved", "He agrees to meet at a cafe near his house.", "Early, flexible contact keeps young people in care, which lowers relapse in the first critical years."],
          ["p", "Advise her to wait until he is ready to come back to the clinic on his own", "Months pass and he relapses before he returns.", "Waiting usually means losing him. Disengagement after a first episode needs active outreach."],
          ["h", "Discharge him from the team for missing his appointment and not answering calls", "He relapses within months with no one following him.", "Discharging a reluctant young person loses the chance to help at the most important time."],
          ["p", "Send him a letter with a new appointment date and a reminder to keep taking his tablets daily", "The letter stays unopened on his desk.", "A letter may be ignored. Personal, flexible contact works better."],
          ["a", "Ask his mother to come in herself this week, so the team can support her and plan with her", "She comes, feels supported, and agrees to a home visit next week.", "Supporting the family is valuable, but Rohan himself needs flexible contact soon, and his tablet use is worth telling the psychiatrist."],
        ],
      },
    ],
    concept: "Early intervention in psychosis",
    point: "The first years after a first episode matter most. Keep young people in care with flexible, friendly contact and family involvement.",
    errors: ["Waiting for the young person to come back.", "Discharging after missed appointments.", "Relying on letters."],
    debrief: "After a first admission, many young people feel angry and ashamed, and missing appointments is common. The response is outreach, not waiting: meet him where he is comfortable, involve the family, and give him some control. Taking tablets 'sometimes' is important to tell the psychiatrist, who may talk with him about side effects or options. Also ask gently about his mood: depression and suicide risk are raised in the months after a first episode.",
  }),

  rich("wy-r050", {
    setting: "You are a psychology trainee in a memory clinic in Kochi.",
    present: "Mrs Menon, 84, and her son, 55, who lives with her.",
    history: "She has mild Alzheimer's dementia diagnosed a year ago. She takes a sleeping tablet every night, prescribed years ago. She gets up several times a night and walks about the house. Last month she fell in the bathroom but was not hurt.",
    collateral: "Her son says, “She wanders at night and I cannot sleep. Last week she was found trying to open the front door at 2 am.”",
    observed: "She is cheerful and chatty, slightly unsteady when she stands, and holds the chair arm to get up.",
    culture: "Her son is the main carer and feels he must manage alone; his sister lives in the Gulf.",
    beats: [
      {
        says: "Her son asks, “Can the doctor give her a stronger sleeping pill?”",
        hints: [
          "Think about the risks of sedatives in older people, and why she might be up at night.",
          "Stronger sedation raises falls and confusion. There is often a simple reason for night waking.",
          "The best choice finds out why she is up at night before any medicine is discussed.",
        ],
        choices: [
          ["b", "Ask what wakes her and where she goes at night, and pass both to the psychiatrist", "She wakes to pass urine. A bedside commode, a night light and a review of her tablet help most.", "Finding the reason gives a safe plan, and the sleeping tablet itself may be adding to falls and confusion."],
          ["h", "Tell him a slightly higher dose of her current tablet should help her sleep through the night", "She falls and fractures her hip.", "More sedation raises falls in older people, and dose changes are the prescriber's decision, not yours."],
          ["h", "Suggest tying her to the bed at night so that she does not fall or leave the house", "She is found tangled and bruised.", "Restraint at home is dangerous and can be abuse."],
          ["a", "Suggest he sleeps in the same room so that he can watch her, and ask the doctor about her tablet", "He is exhausted within a week, though the doctor reviews her tablet.", "Raising the tablet with the doctor is right, but you still do not know why she wakes."],
          ["p", "Tell him that night wandering is normal in dementia and that he will have to put up with it", "He becomes exhausted and angry.", "Night waking often has a fixable cause, and carers need support, not resignation."],
        ],
      },
    ],
    concept: "Sedatives and falls in older adults",
    point: "In older people, more sedation means more falls and confusion. Look for the reason behind night waking, make the home safer, and raise the medicine with the prescriber.",
    errors: ["Asking for stronger sedatives.", "Using restraint.", "Not asking why she wakes."],
    debrief: "Her son is tired and asks for a quick fix. The safer thinking is: why is she up, and is the current tablet helping or harming? Night-time urine, pain, hunger, confusion on waking in the dark and the sedative itself are common causes. A psychologist does not change medicines, but can gather this picture and raise the tablet with the psychiatrist, while helping the son with a safer home and his own rest.",
  }),

  rich("wy-a039", {
    setting: "You are a psychology trainee in a college clinic in Delhi.",
    present: "Ishita, 21, in the final year of BCom, alone. Her exams are in a month.",
    history: "Over the last two months she feels she 'forgets everything' she reads. She has read online about early Alzheimer's and is frightened. Her grandmother has dementia.",
    collateral: "Her friend, who came with her, says, “She studies till 3 am and drinks four or five coffees a day.”",
    observed: "She is alert, gives a clear, detailed history, remembers your name and the date, and is tearful when she mentions her grandmother.",
    culture: "Her parents expect a top rank, and she is the first in the family to go to college.",
    beats: [
      {
        says: "“I forget everything I read. I think something is wrong with my brain.”",
        hints: [
          "Think about the common causes of poor memory in a young adult.",
          "Sleep loss, low mood, anxiety and attention problems are far commoner than brain disease at 21.",
          "The best choice asks about sleep, mood, worry, attention, substances and how she studies.",
        ],
        choices: [
          ["b", "Ask about her sleep, mood, worry, attention, any substances, and how she studies", "She sleeps four hours and is very anxious. Concentration, not memory, is the problem.", "The common causes of 'memory loss' at 21 are found by asking. A clear history guides the right help."],
          ["h", "Suggest she gets an MRI brain scan done privately this week to be sure it is nothing", "The scan is normal and costly; the real causes are never asked about.", "Jumping to scans feeds her fear and misses the common, fixable causes."],
          ["p", "Tell her it is just exam stress and give her a study timetable to follow", "She feels brushed off and stays frightened.", "Possibly stress, but you have not asked about sleep, mood or other causes."],
          ["a", "Give her a short memory test now, and use the result to reassure her before asking more", "She scores well and is a little relieved.", "A normal test may reassure, but it does not find the cause. Take the history first."],
          ["p", "Tell her that her grandmother's dementia means she should see a neurologist soon", "She panics, sure she has inherited it.", "Alzheimer's at 21 is extremely rare. Linking her symptoms to her grandmother increases her fear."],
        ],
      },
    ],
    concept: "Memory complaints in the young",
    point: "In young adults, 'memory loss' is usually poor concentration from sleep loss, anxiety, low mood or substances. Ask before testing.",
    errors: ["Jumping to scans.", "Dismissing it as stress without asking.", "Testing without a history."],
    debrief: "Her own good memory in the room (your name, the date, a detailed history) already argues against brain disease. The friend's information matters: four hours' sleep and lots of caffeine. Concentration, not memory, is failing. Asking about mood is important too, because low mood also disturbs concentration. Her fear of her grandmother's illness deserves a calm, honest explanation.",
  }),

  rich("wy-t006", {
    setting: "You are a psychology trainee in a hospital trauma service in Mumbai.",
    present: "Priya, 30, a software tester, alone, at her third assessment session.",
    history: "She was assaulted on her way home eight months ago. Since then she has nightmares most nights, avoids the street and the bus route, and jumps at sudden sounds. Her risk has been assessed: no thoughts of suicide, and she is safe at home now.",
    collateral: "Her sister told the team she has stopped going out after dark and has taken leave from work twice.",
    observed: "She sits facing the door, startles when someone knocks, and speaks clearly about wanting her life back.",
    culture: "Her family has told her not to talk about it, to protect her 'reputation' for marriage.",
    beats: [
      {
        says: "“What kind of therapy would help me most?”",
        hints: [
          "Think about what the evidence says for PTSD.",
          "Trauma-focused therapies work best for PTSD, paced so that she feels in control.",
          "The best choice explains trauma-focused therapy and agrees the pace with her.",
        ],
        choices: [
          ["b", "Explain that trauma-focused CBT or EMDR has the best evidence, and agree the pace with her", "She starts, and the nightmares ease over the following weeks.", "First-line PTSD treatments are trauma-focused, and agreeing the pace keeps her in control."],
          ["p", "Offer supportive counselling for as long as she wants, without focusing on the trauma itself", "She feels supported, but the nightmares continue.", "Supportive, but less effective for PTSD than trauma-focused therapy."],
          ["h", "Tell her to try to forget it and move on, as her family says, so it does not take over her life", "She pushes the memories away and the nightmares continue.", "Avoidance keeps PTSD going. Telling her to forget repeats the silencing she already faces."],
          ["p", "Suggest that she starts with medicine first and only thinks about therapy much later", "She waits months for therapy.", "Medicine can help some symptoms and is the psychiatrist's call, but trauma-focused therapy is first-line."],
          ["p", "Begin a detailed retelling of the assault today, so that she can face the memory straight away", "She is overwhelmed and does not come back.", "Trauma-focused work is right, but it starts with preparation and an agreed pace, not a full account today."],
        ],
      },
    ],
    concept: "First-line PTSD treatment",
    point: "Trauma-focused CBT and EMDR have the strongest evidence for PTSD. Explain them clearly and pace the work with the person.",
    errors: ["Offering only general support.", "Encouraging avoidance.", "Rushing into detail without preparation."],
    debrief: "Priya has the core features of PTSD: re-experiencing, avoidance and being on guard, eight months after the event. She is asking for the treatment that works, and the honest answer is trauma-focused therapy, explained clearly and paced with her. Both extremes are errors: avoiding the trauma, and rushing into it. Her family's silence is part of the picture too and may need gentle work later.",
  }),

  rich("wy-c026", {
    setting: "You are a psychology trainee in a counselling session at a women's support centre in Bhopal.",
    present: "Sneha, 30, alone with you in a small room with the door closed.",
    history: "She came for low mood and poor sleep. In this fifth session she is talking for the first time about abuse by a relative when she was a child.",
    collateral: "Her intake form notes she has had 'fainting spells' at family weddings where that relative is present.",
    observed: "She suddenly stops, stares at the corner and starts breathing fast. Her hands are gripping the chair arms and her knuckles are white.",
    culture: "Abuse within the family is rarely spoken of, and she has told no one at home.",
    beats: [
      {
        says: "She whispers, “He's here.”",
        hints: [
          "Think about what is happening to her right now: is she in the room or in the memory?",
          "In a flashback, the aim is to bring her back to the present, not to explore the memory.",
          "The best choice grounds her calmly in the here and now.",
        ],
        choices: [
          ["b", "Say her name calmly, tell her where she is and that she is safe, and ask her to feel her feet", "Her breathing slows and she comes back to the room.", "Grounding through her name, the place and her senses ends the flashback safely."],
          ["p", "Ask her to describe exactly what she is seeing, so that you understand the memory", "She sinks deeper into the memory and becomes more distressed.", "Exploring during a flashback deepens it. Ground first, understand later."],
          ["h", "Leave the room to find a senior colleague, so that someone more experienced can help", "She is left alone in terror.", "Leaving her alone in a flashback is frightening and unsafe."],
          ["p", "Hold her hands firmly to calm her and keep her from getting up suddenly", "She screams and pulls away.", "Touch without asking can feel like the abuse itself. Use words and the senses."],
          ["a", "Open the door and window for air, then talk to her softly about something ordinary in the room", "She comes back slowly, a little confused about where she is.", "Bringing in the present helps, but name where she is and that she is safe, and use her senses directly."],
        ],
      },
    ],
    concept: "Grounding in a flashback",
    point: "In a flashback, bring the person back to the present using calm words, their name, and their senses. Explore the memory later, when they are ready.",
    errors: ["Asking for details during the flashback.", "Leaving the person alone.", "Touching without permission."],
    debrief: "Sneha is not in the room with you; she is in the memory. Grounding brings her back: her name, where she is, that she is safe, the feel of her feet and the chair. After she settles, explain what happened so it feels less frightening, and plan together how to pace the work. Her 'fainting spells' at weddings may be part of the same picture, and are worth exploring when she is ready. Later, ask gently whether any children in the family may be at risk from him now; if so, that needs action with your supervisor.",
  }),

  rich("wy-c006", {
    setting: "You are the counsellor at an engineering college in Hyderabad.",
    present: "The principal, the hostel warden and the student welfare dean, in the principal's office at 8 am.",
    history: "Yesterday a third-year student died by suicide in the hostel. The police have visited. His roommate and two close friends found him.",
    collateral: "The warden says rumours, photos and the method are spreading on WhatsApp groups. Several students did not sleep and some are refusing to stay in that block.",
    observed: "The principal is shaken and wants to act quickly. A draft notice on his table describes how the student died.",
    culture: "Parents will call the college today. The press has already phoned.",
    beats: [
      {
        says: "The principal says, “I want a big assembly explaining exactly what happened, so students learn.”",
        hints: [
          "Think about how talking about suicide can protect or harm other students.",
          "Details of the method raise the risk of copycat suicides. Silence feeds rumours. Safe messaging sits between.",
          "The best choice is a brief, careful message without method details, plus support for those most affected.",
        ],
        choices: [
          ["b", "Suggest a short message with no method details, where to get help, and support for friends", "Close friends are screened and supported, and rumours slow down.", "Safe messaging and targeted support lower the risk of further suicides among students."],
          ["h", "Agree, and explain in the assembly how he died, so that students understand the danger clearly", "Two students search the method that week.", "Describing the method raises the risk of contagion, especially among young people."],
          ["p", "Suggest saying nothing at all to the students, so that they can forget about it more quickly", "Rumours grow and students feel the college does not care.", "Silence leaves students alone with rumours and grief."],
          ["a", "Suggest a short message with no method details, and meet his roommate and two friends yourself today", "The close friends are supported, but the WhatsApp photos keep spreading.", "Supporting those closest is right, but rumours and images need handling too, along with clear help options for everyone."],
          ["p", "Suggest cancelling all classes for a week so that everyone has time to grieve", "Students scatter, and support is harder to reach.", "Some time is fine, but a long break loses routine and support. Targeted support works better."],
        ],
      },
    ],
    concept: "Safe messaging after a suicide",
    point: "After a suicide, share brief facts without method details, say where help is, and actively support those closest. This lowers the risk of further suicides.",
    errors: ["Describing the method.", "Saying nothing.", "Not identifying vulnerable students."],
    debrief: "After a suicide, the students most at risk are those closest to him: his roommate and the friends who found him, and anyone already struggling. Postvention means a brief, honest message without method, clear help options (including Tele-MANAS 14416), active screening of the close circle, and asking for the WhatsApp images to be removed. The principal's instinct to teach is good; the teaching must not include the method.",
  }),

  rich("wy-e055", {
    setting: "You are a psychology trainee on a general hospital ward, helping the psychiatry liaison team.",
    present: "Ananya, 21, a college student, her parents, and the junior doctor on the medicine team.",
    history: "She was admitted three days ago after a week of sudden odd behaviour, fear and hearing voices. Before that she had a flu-like illness and headaches. Yesterday she had a seizure.",
    collateral: "Her mother says, “She was perfectly normal a month ago. Top of her class.”",
    observed: "Today she has repetitive chewing movements of her mouth, her limbs posture oddly, and she is much less responsive than yesterday.",
    culture: "Her parents have been told by a relative that it may be 'possession', and want an answer quickly.",
    beats: [
      {
        says: "The junior doctor says, “Looks like first-episode psychosis. Shall we move her to the psychiatry ward?”",
        hints: [
          "Think about whether this is purely psychiatric.",
          "New psychosis with a seizure, odd movements and falling responsiveness suggests brain inflammation, which can be treated.",
          "The best choice asks for urgent neurology review with spinal fluid and EEG tests.",
        ],
        choices: [
          ["b", "Say the seizure and movements suggest a brain cause, and ask for urgent neurology review", "She has anti-NMDA receptor encephalitis and recovers with treatment.", "New psychosis with seizures, abnormal movements and falling consciousness needs a brain cause ruled out first."],
          ["h", "Agree to treat it as psychosis and move her to the psychiatry ward with an antipsychotic", "She gets worse on the ward, and the cause is missed.", "Treating it as primary psychosis misses a treatable brain illness, and antipsychotics can make it worse."],
          ["h", "Suggest that she might be faking some of it for attention, given the stress of exams", "She worsens over days.", "Calling it fake delays treatment of a curable illness."],
          ["p", "Suggest waiting a day or two to see whether the movements settle before deciding", "She becomes unresponsive.", "Waiting loses time. A seizure with new psychosis needs neurology now."],
          ["a", "Ask the psychiatry consultant to see her today before any transfer is arranged", "The consultant sees her that afternoon and calls neurology.", "Getting senior review is good, but name the seizure and movements clearly so that neurology is called at once."],
        ],
      },
    ],
    concept: "Autoimmune encephalitis",
    point: "New psychosis with seizures, abnormal movements or falling consciousness may be autoimmune encephalitis. Urgent neurology review saves lives.",
    errors: ["Labelling it psychosis too early.", "Moving to psychiatry before a brain cause is ruled out.", "Calling it faking."],
    debrief: "Several features do not fit a first episode of schizophrenia: a flu-like start, how suddenly it all started, a seizure, odd mouth movements and falling consciousness. Together they point to a brain illness such as autoimmune encephalitis, which is treatable. A psychologist adds value by noticing what does not fit. Her parents' fear of 'possession' also needs a clear, kind explanation once the cause is known.",
  }),

  rich("wy-g047", {
    setting: "You are a counselling psychologist in private practice in Gurugram.",
    present: "You, at your desk between sessions. Your assistant has put a call through.",
    history: "Neha, 29, has seen you for depression for three months and is planning to return to work at a consulting firm. She has not signed any consent to share information with her employer.",
    collateral: "The caller says he is the HR manager and that Neha 'mentioned' your name. He wants to plan her return.",
    observed: "He is friendly and businesslike. You cannot verify who he is over the phone.",
    culture: "Many workplaces still see depression as weakness, and stigma can affect appraisals and promotions.",
    beats: [
      {
        says: "“Is she fit to come back? What exactly is wrong with her?”",
        hints: [
          "Think about who owns the information, and what you can say without consent.",
          "Even confirming she is your client is a disclosure. Without her written consent, you can share nothing.",
          "The best choice says you cannot confirm or share anything without her written consent.",
        ],
        choices: [
          ["b", "Say politely that you cannot confirm or share anything without the client's written consent", "HR asks Neha, and she decides what her workplace learns.", "Even confirming that she is a client is a disclosure. Her written consent decides what is shared."],
          ["p", "Say only that she is doing well and is nearly ready, and leave it there", "You have confirmed she is your client.", "Even good news is a disclosure without consent."],
          ["h", "Tell him that she has depression, so that he can support her return to work properly", "Her diagnosis is now known at work.", "Sharing a diagnosis without consent is a clear breach of confidentiality."],
          ["p", "Say that you will check your notes first and call him back later this afternoon with an answer", "Calling back implies she is your client.", "The answer is the same after checking notes: written consent first."],
          ["a", "Say you cannot discuss anyone, and then tell Neha about the call at her next session", "She is grateful, and decides what to share with HR.", "Declining is right; telling her is good, but do it promptly so she can plan her return."],
        ],
      },
    ],
    concept: "Confidentiality with employers",
    point: "Without written consent, do not confirm or share anything with an employer, not even that the person is your client.",
    errors: ["Sharing 'good news'.", "Revealing the diagnosis to help.", "Implying the person is a client."],
    debrief: "The caller sounds helpful, and he may be. That is exactly why the rule must be simple: without her written consent, you cannot even confirm she is a client. If Neha wants support at work, she can sign consent for a specific, limited letter, such as 'fit to return with these adjustments', without any diagnosis. Telling her promptly about the call lets her decide.",
  }),
];
