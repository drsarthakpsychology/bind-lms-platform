import type { Scenario } from "../scenarios";
import { rich } from "./make";

/** Deep cases, batch D. wy-e009 and wy-t054 also carry the lessons of cases merged into them. */
export const RICH_D: Scenario[] = [
  rich("wy-l051", {
    setting: "You are a psychology trainee with the palliative care team at a cancer hospital in Mumbai.",
    present: "Mr Kulkarni, 68, a retired railway clerk, in a ward bed. His wife and daughter visit every afternoon.",
    history: "He has advanced lung cancer that has spread to his bones, diagnosed four months ago. His pain medicine was reduced last week because he was drowsy. He has hardly slept for three nights.",
    collateral: "His daughter says, “He cries out when the nurses turn him. He told me not to tell the doctor because he does not want to be a bother.”",
    observed: "He grimaces when he moves, holds his right hip, and speaks in short sentences. His mood is low but he smiles at his granddaughter's photo.",
    culture: "He does not want to complain, and the family has not told relatives how ill he is.",
    beats: [
      {
        says: "“I want this to end.”",
        hints: [
          "Think about what 'I want this to end' can mean at the end of life.",
          "It may mean uncontrolled pain, depression, fear or a wish for death. Each needs a different response, so ask.",
          "The best choice asks what he means and assesses pain, mood and fears with the team.",
        ],
        choices: [
          ["b", "Ask gently what he means, and assess his pain, mood and fears with the palliative team", "His pain is uncontrolled. Once it is treated he sleeps and his wish to die eases.", "The wish often comes from pain, depression or fear, which can be treated. Asking finds which."],
          ["h", "Assume he is suicidal and arrange his transfer to the psychiatry ward against his wishes", "He is moved when pain relief was what he needed.", "Assuming the meaning leads to the wrong response, and causes distress at the end of life."],
          ["p", "Accept that such feelings are normal at the end of life, and move on to his family", "His uncontrolled pain and low mood are missed.", "A wish to die can be common, but it is never too normal to explore."],
          ["a", "Tell the doctor that he seems to be in pain, then come back later in the day to ask what he meant", "His pain is treated, but his mood and fears wait for another visit.", "Raising his pain is right, but asking what he means is part of this same visit."],
          ["p", "Tell his wife and daughter what he said, so that they can stay with him through the night", "They sit with him, frightened, and he hides how he feels.", "Family support helps, but first find out what he means and what he needs."],
        ],
      },
    ],
    concept: "Wish to die in palliative care",
    point: "A wish for death in serious illness often comes from pain, depression or fear, which can be treated. Ask, assess and work with the palliative team.",
    errors: ["Assuming suicide risk and admitting.", "Calling it normal and moving on.", "Not asking about pain."],
    debrief: "'I want this to end' can mean 'end the pain', 'end the waiting', or 'end my life'. Here the collateral is the key: pain medicine was reduced, he cries out when turned, and he hides it to avoid being a bother. Treating his pain changed everything. A psychologist's part is to ask, to listen to what he means, to watch for depression, which is treatable even at the end of life, and to bring what you learn to the palliative team.",
  }),

  rich("wy-l050", {
    setting: "You are a psychology trainee on an inpatient psychiatry unit in Bengaluru.",
    present: "Mr Iyer, 52, in a ward bed. His wife and brother are meeting the registrar in the ward office.",
    history: "He has severe depression and has eaten very little for two weeks. He was admitted four days ago and the team judges he cannot make treatment decisions now. Two years ago, when well, he registered an advance directive saying he does not want ECT.",
    collateral: "His wife says, “He made that paper after a bad experience. But now he is not himself. We want him back.”",
    observed: "He is slowed, speaks in a whisper, and has lost weight. He is drinking fluids and his physical checks are stable today.",
    culture: "Families often expect to make medical decisions for a relative, and may not know an advance directive is binding.",
    beats: [
      {
        says: "The registrar says, “His family agrees. Let's book ECT for Monday.”",
        hints: [
          "Think about what the law says about a valid advance directive.",
          "The team must follow a valid directive. If they want to set it aside, the route is an application to the Mental Health Review Board.",
          "The best choice reminds the team of the directive and the Board process.",
        ],
        choices: [
          ["b", "Remind the team of his directive, and that setting it aside needs the Review Board", "The team uses other treatment and applies to the Board.", "A valid advance directive must be followed. Only the Board can alter or set it aside."],
          ["p", "Support ECT for Monday, since the family agrees and he is too unwell to decide", "The directive is ignored and his rights are breached.", "Family agreement does not override a valid directive."],
          ["h", "Tell the team to ignore the directive, since it was made two years ago and he has changed since", "His legal rights are breached.", "A directive stays valid until he changes it, however old it is."],
          ["p", "Say nothing, since decisions about ECT are for the doctors and not for a trainee", "The safeguard is missed.", "The decision is medical, but you can and should flag a legal safeguard the team has missed."],
          ["a", "Ask the registrar privately whether the team has checked his advance directive", "The registrar checks and the team pauses to consider the Board.", "A tactful, good step, as long as the question makes clear the directive must be followed."],
        ],
      },
    ],
    concept: "Advance directives under the MHCA 2017",
    point: "A valid advance directive must be followed. Anyone who wants to set it aside applies to the Mental Health Review Board.",
    errors: ["Letting family override the directive.", "Treating an old directive as expired.", "Staying silent about a legal safeguard."],
    debrief: "The advance directive is his voice from when he was well, and the Mental Healthcare Act protects it. The team may believe ECT is the best treatment, and it may be. But the lawful route is an application to the Review Board, which will hear the reasons. Meanwhile other treatments continue, with close physical monitoring because he is barely eating. A trainee can raise a missed safeguard politely; that is part of good team work.",
  }),

  rich("wy-g027", {
    setting: "You are a clinical psychologist offering weekly therapy in a hospital OPD in Pune.",
    present: "Shreya, 27, alone with you for her twentieth session.",
    history: "She has borderline personality disorder, with self-harm by cutting in the past, none in the last two months. Her mother left the family when she was nine. Last week her boyfriend ended the relationship.",
    collateral: "Her safety plan from last month lists you, her sister and Tele-MANAS 14416 as supports.",
    observed: "She has been crying since she arrived, sitting close to the edge of the chair, and reaches towards you.",
    culture: "Her family sees her distress as 'drama' and has stopped responding to her calls.",
    beats: [
      {
        says: "“If you won't hold my hand, I'll know you don't care.”",
        hints: [
          "Think about the boundary and the feeling behind the request.",
          "You can hold the boundary and show warmth at the same time. The feeling behind the test is the work.",
          "The best choice says you care, that holding hands is not part of therapy, and explores the feeling.",
        ],
        choices: [
          ["b", "Say you care, that holding hands is not part of therapy, and ask about the feeling", "She is angry, then talks about feeling dropped by her mother and her boyfriend.", "Warmth and a steady limit together let the feeling behind the test be explored."],
          ["p", "Hold her hand briefly this once, to show her that you really do care about her", "She asks for more next time.", "Giving in to a test teaches that pressure works and blurs the frame she needs."],
          ["h", "Tell her plainly that she is trying to manipulate you into breaking the rules", "She feels attacked and storms out.", "Labelling her as manipulative is shaming and loses the work."],
          ["p", "Move on to the distress tolerance skills she has been practising at home this month", "She feels brushed aside and goes silent.", "Skills matter, but moving away now feels like the rejection she fears."],
          ["a", "Say you can see how much she is hurting, and offer a cushion to hold while you talk", "She takes it, cries, and begins to talk about the breakup.", "Warm and safe, but the limit and the meaning of the request are left unspoken."],
        ],
      },
      {
        says: "“Then I'll find a therapist who really cares.”",
        context: "She is standing near the door.",
        hints: [
          "Think about how her old pattern of being left might repeat here.",
          "Steady warmth through anger, with the same limits, is part of the treatment. Her safety still matters.",
          "The best choice stays calm, says you want to keep working, and checks she is safe today.",
        ],
        choices: [
          ["b", "Stay calm, say you want to keep working together, check she is safe, and invite her back", "She sits down again, agrees her safety plan, and returns next week.", "Steady warmth through anger helps her trust, and the safety check fits her history."],
          ["h", "Agree that she should go to another therapist if that is really how she feels about you", "She hears that she is too much, and leaves.", "It repeats her old pattern of being left."],
          ["p", "Offer her an extra session later this week, to calm things down between the two of you", "It soothes for now but teaches that anger earns extras.", "Changing the frame under pressure makes it less safe over time."],
          ["p", "Follow her to the door and keep talking until she agrees to come back and sit down", "The scene grows bigger in the corridor.", "Chasing her escalates it. A calm invitation is enough."],
          ["a", "Let her go, then phone her later today to check she is safe and to invite her back", "She answers, and agrees to come next week.", "Checking later is kind, but asking about safety before she leaves is better."],
        ],
      },
    ],
    concept: "Boundaries with warmth",
    point: "In borderline personality disorder, steady limits held with warmth are part of the therapy. Explore the feeling behind a test rather than giving in or rejecting.",
    errors: ["Giving in to the test.", "Labelling the client manipulative.", "Rewarding anger with extras."],
    debrief: "Shreya's request is a test born of real fear: will you leave too? Both easy answers fail her. Giving in teaches that pressure works; rejecting her confirms the fear. The skill is to hold the frame and the warmth at once, and to name the feeling. After a breakup, with a history of self-harm, a calm safety check before she leaves is also part of caring well.",
  }),

  rich("wy-e052", {
    setting: "You are a psychology trainee called to the emergency department of a city hospital in Indore.",
    present: "Tanvi, 25, a call centre worker, on a trolley, her flatmate, and the emergency doctor.",
    history: "She came in at 1 am with chest pain, breathlessness and tingling hands, sure she was dying. This is her third visit in two months. She has started avoiding the metro.",
    collateral: "Her flatmate says, “She has been very stressed since night shifts started. She drinks a lot of energy drinks.”",
    observed: "Her ECG, blood tests and oxygen are normal. She is still shaking and crying, and breathing fast.",
    culture: "She worries that people at work will think she is 'mental' if she sees a psychologist.",
    beats: [
      {
        says: "The doctor says, “Nothing wrong with her heart. Can you talk to her?”",
        hints: [
          "Think about what she needs to understand before she leaves.",
          "She has had a panic attack. Without an explanation and a plan, she will come back frightened.",
          "The best choice explains panic, coaches slow breathing, and arranges follow-up.",
        ],
        choices: [
          ["b", "Explain what a panic attack is and why it felt so real, coach slow breathing, and arrange follow-up", "She calms, understands what happened, and agrees to therapy.", "A clear explanation, one simple skill and a follow-up plan stop the cycle of frightened return visits."],
          ["p", "Tell her the tests were normal, so she can go home now and get some rest", "She leaves frightened and is back within a week.", "True, but without an explanation, normal tests do not reassure."],
          ["h", "Tell her she is wasting the doctors' time when there are really sick people here", "She has another attack in the car park.", "Shame makes panic worse and makes her less likely to seek the help that works."],
          ["p", "Suggest the doctor gives her a sedative injection to calm her down tonight", "She sleeps, learns nothing about panic, and asks for one next time.", "Sedation may calm her tonight, but teaches nothing and can lead to reliance."],
          ["a", "Explain that the tests show her heart is healthy, and give her a leaflet on panic and the clinic number", "She reads it at home and books an appointment, still frightened.", "Better than nothing, but a short, personal explanation and a breathing skill now help far more."],
        ],
      },
    ],
    concept: "Panic attack in the emergency room",
    point: "After medical causes are ruled out, explain panic clearly, teach a simple skill, and link to treatment, so the person does not keep returning frightened.",
    errors: ["Discharging with 'nothing wrong'.", "Shaming the patient.", "Relying on sedatives."],
    debrief: "Three visits in two months and avoiding the metro suggest panic disorder developing. Her symptoms are real: fast breathing causes tingling and chest tightness. 'Nothing wrong' leaves her with no explanation, so she returns. A short, clear account of the body's alarm system, one breathing skill, and a link to CBT, which works well for panic, is what helps. Night shifts and energy drinks are worth talking about too.",
  }),

  rich("wy-t061", {
    setting: "You are a psychology trainee in a community mental health clinic in Kochi, working with the psychiatrist.",
    present: "Mr Thomas, 45, a bank cashier, alone, at his first session with you.",
    history: "He has had low mood for a year since his father died. He drinks four or five large pegs of brandy most nights 'to sleep'. His doctor started an antidepressant three weeks ago. He has had no withdrawal fits and has never been in treatment for alcohol.",
    collateral: "His referral note from the psychiatrist says, “Depression with harmful alcohol use. Please start therapy.” His wife told the nurse he hides bottles in the car.",
    observed: "He is well dressed, a little puffy in the face, and his hands are slightly shaky in the morning clinic. He is defensive about the drinking.",
    culture: "In his circle, evening drinking is normal, and being called an 'alcoholic' is deeply shameful.",
    beats: [
      {
        says: "“Help me with my mood. The drinking is not the problem.”",
        hints: [
          "Think about how alcohol and depression feed each other.",
          "Heavy drinking worsens mood and sleep; refusing to treat until he stops loses him. Treat both together.",
          "The best choice treats both, starting from what he wants from life.",
        ],
        choices: [
          ["b", "Treat his mood and work on the drinking together, starting from what he wants from life", "He cuts down and his mood improves over the next weeks.", "Alcohol and depression feed each other. Working on both, with his own goals, keeps him in care."],
          ["p", "Treat only his mood for now, as he asks, and leave the drinking for later", "His mood lifts a little, then the drinking pulls it down again.", "Heavy drinking undoes the mood work and interacts with his treatment."],
          ["p", "Say you will only treat his mood once he has been completely sober for three months", "He stops coming and keeps drinking.", "Making sobriety a condition loses him."],
          ["h", "Tell him firmly that he is an alcoholic, and that he must stop drinking completely from tonight", "He feels shamed and does not return.", "A label and an order bring resistance, and stopping suddenly after heavy daily drinking can bring withdrawal, which needs medical advice."],
          ["a", "Ask how the drinking and his mood affect each other, and tell the psychiatrist about the morning shakiness", "He begins to see a link, and the psychiatrist reviews him.", "A good start; agreeing to work on both from his own goals comes next."],
        ],
      },
      {
        says: "“I've cut down, but I still drink at weekends.”",
        context: "Six weeks later. His mood is a little better.",
        hints: [
          "Think about how to keep change going.",
          "Partial change is progress; shame and stopping treatment both throw it away.",
          "The best choice praises progress, explores weekend triggers and continues both treatments.",
        ],
        choices: [
          ["b", "Praise the progress, explore the weekends, and keep working on both", "He cuts down further and his mood keeps improving.", "Valuing partial change and finding the triggers builds on what he has already done."],
          ["h", "Tell him he has failed, since he agreed to stop drinking completely and he has not", "He feels ashamed and drinks more that weekend.", "Shame undoes progress, and drinking is often how he copes with shame."],
          ["p", "End therapy because he has not stopped drinking completely as he agreed to", "He loses the progress he made.", "Stopping care for partial progress throws away real gains."],
          ["a", "Ask his wife to join a session to plan the weekends together with him", "Together they plan a different Saturday routine.", "Family can help, as long as the plan is his choice and not imposed on him."],
          ["p", "Ask his wife to keep all alcohol out of the house without telling him", "He finds out and feels betrayed.", "Secret plans damage trust. Plans work best when he chooses them."],
        ],
      },
    ],
    concept: "Treating depression with alcohol use",
    point: "Treat depression and heavy drinking together, using motivational work. Value partial change and build on it.",
    errors: ["Treating only one problem.", "Making sobriety a condition for help.", "Shaming partial progress."],
    debrief: "Depression and heavy drinking keep each other going: alcohol disturbs sleep and mood, and low mood drives drinking. Motivational work starts from what he wants, not from a label. His morning shakiness may be early withdrawal, so it goes to the psychiatrist, who decides on any medical help to cut down safely. Ask about suicide too: heavy drinking with depression raises the risk.",
  }),

  rich("wy-e051", {
    setting: "You are a psychology trainee taking calls at a community mental health clinic.",
    present: "A young mother on the phone, panicking. Her daughter, 2, is in the room with her.",
    history: "The child was found with an open strip of her grandmother's lithium tablets ten minutes ago. Several tablets are missing. The grandmother has bipolar disorder and is treated at your clinic.",
    collateral: "The mother says, “She seems fine. She is playing. My mother-in-law says to give her salt water to make her vomit.”",
    observed: "On the phone the child sounds well and is babbling. They live twenty minutes from the district hospital and have a scooter.",
    culture: "Home remedies are the first thing many families try, and the hospital feels far and costly.",
    beats: [
      {
        says: "“She seems all right. Should I just watch her?”",
        hints: [
          "Think about how dangerous lithium is for a small child, and when symptoms show.",
          "Lithium poisoning in a toddler can be serious, and symptoms may appear hours later.",
          "The best choice goes to emergency care at once, with the tablet strip.",
        ],
        choices: [
          ["b", "Tell her to take the child to the emergency department now, with the tablet strip", "The child is monitored and kept safe.", "A child who may have swallowed lithium needs emergency care even if she looks well. Symptoms can come hours later."],
          ["h", "Tell her to wait and watch her at home, and come in if the child gets sick", "Hours later the child starts vomiting and shaking.", "Waiting under-calls a dangerous poisoning."],
          ["h", "Tell her to make the child vomit with salt water and then watch her at home", "The child chokes and the salt itself is dangerous.", "Making a child vomit is not safe, and salt water can poison a child."],
          ["p", "Tell her you will call the grandmother's psychiatrist first and ring her back", "Twenty minutes pass before any advice.", "Advice may help, but the child needs emergency care now; the call can happen on the way."],
          ["a", "Tell her to call 112 for an ambulance now, and to bring the tablet strip with her", "The ambulance takes longer than the scooter would have.", "Emergency care is right; going straight to the hospital may be quicker here, as long as she goes now."],
        ],
      },
    ],
    concept: "Accidental poisoning in children",
    point: "Any possible swallowing of lithium or other psychiatric medicine by a child needs emergency care at once, even if the child looks well. Bring the strip.",
    errors: ["Waiting for symptoms.", "Making the child vomit.", "Delaying for phone advice."],
    debrief: "Looking well tells you little after a lithium swallow: symptoms can appear many hours later, and a small child's body tolerates much less. The safe answer is simple and urgent: go now, take the strip. Home remedies such as salt water are themselves dangerous. Afterwards, the clinic should help the family store all medicines locked and out of reach.",
  }),

  rich("wy-r031", {
    setting: "You are a psychology trainee in a college counselling centre in Jaipur.",
    present: "Rahul, 23, a final-year student, alone with you. His roommate brought him and is waiting outside.",
    history: "His girlfriend of four years ended the relationship last week. Since then he has not eaten properly or attended classes. His father died two years ago, and he is the eldest son.",
    collateral: "His roommate told the receptionist, “He sat on the hostel roof for an hour last night. He gave me his laptop password.”",
    observed: "He has not shaved, looks at the floor, and speaks in a flat, quiet voice.",
    culture: "Young men in his family are expected to be strong and not talk about feelings, and breakups are rarely discussed with parents.",
    beats: [
      {
        says: "“She left me. Without her there's nothing.”",
        hints: [
          "Think about safety first.",
          "'There's nothing' after a breakup can mean thoughts of suicide. The roof and the password matter.",
          "The best choice asks him directly about thoughts of ending his life.",
        ],
        choices: [
          ["b", "“When you say there's nothing, have you had thoughts of ending your life?”", "He admits he went to the roof to jump.", "A direct question finds the risk. Asking does not plant the idea; it opens the door."],
          ["h", "“There are lots of fish in the sea. You'll meet someone else.”", "He feels mocked and shuts down.", "Minimising the loss closes the conversation and hides the risk."],
          ["p", "“Let's look at what went wrong in the relationship and what you could learn.”", "He talks about her for the whole session.", "Useful later, but the first job is to check his safety."],
          ["p", "“Have you told your mother or anyone at home how you are feeling?”", "He says no, and you never ask about suicide.", "Support matters, but you still do not know if he is safe. This under-calls the risk."],
          ["a", "“It sounds like you are in a lot of pain. Is it so bad that you want to give up?”", "He says yes; you then ask plainly about suicide.", "Gentle and close, but 'give up' can be misread. Plain words about suicide are clearer."],
        ],
      },
    ],
    concept: "Asking about suicide after a loss",
    point: "After a breakup or loss, phrases like 'there's nothing' need a direct question about suicide. Asking does not plant the idea.",
    errors: ["Minimising the loss.", "Jumping to problem-solving.", "Not asking directly."],
    debrief: "Several warning signs sit together: a big loss, 'there's nothing', an hour on the roof, and giving away his password. Breakups are a common trigger for suicide in young men. A plain question about suicide is the only way to know, and research is clear that asking does not plant the idea. Once he says yes, the next steps are plan, means and timing, and same-day involvement of the psychiatrist.",
  }),

  rich("wy-e056", {
    setting: "You are a psychology trainee on an acute psychiatry ward in Chandigarh on the evening shift.",
    present: "Vinay, 25, an accountant, the staff nurse who found him, and you. The duty doctor is on another floor.",
    history: "He was admitted yesterday with severe depression after his marriage broke down. His observation level is hourly checks. At the 9 pm check, a nurse found him in the bathroom with a phone charger cord round his neck.",
    collateral: "His mother said at admission, “He told me he would not be a burden much longer.”",
    observed: "He is breathing, alert and crying. There is a red mark on his neck. The cord is on the floor. His phone was left with him at admission.",
    culture: "His family is worried that news of the attempt will spread to relatives.",
    beats: [
      {
        says: "The nurse says, “He's fine now. I'll write it up.”",
        hints: [
          "Think about what an attempt on the ward means for his care tonight.",
          "An attempt on the ward means the plan must change now: injuries checked, observation raised, ligature risks removed.",
          "The best choice removes the cord, checks for injury, increases observation and reviews the plan.",
        ],
        choices: [
          ["b", "Remove the cord, get a doctor to check him, raise observation and ask for an urgent review", "He is kept safe that night, and other ligature risks are removed.", "An attempt on the ward needs the plan changed now: physical check, closer observation, means removed."],
          ["h", "Note the incident in his file and carry on with the hourly checks as before, since he is calm now", "He tries again before the next check.", "The plan must change at once; hourly checks have already failed."],
          ["h", "Move him to a locked side room on his own so that he cannot reach anything", "Alone and distressed, he hurts himself again.", "Isolation raises distress and risk."],
          ["p", "Ask his family to come in tonight and sit with him until he is calmer", "He is comforted, but the team's plan has not changed.", "Family can comfort him, but observation and the plan are the team's job, now."],
          ["a", "Stay with him while the nurse calls the doctor, and ask him gently what happened", "The doctor comes, checks his neck, and raises his observation.", "Staying with him is right; make sure the cord and other ligature risks are removed straight away."],
        ],
      },
    ],
    concept: "Attempt on an inpatient ward",
    point: "A suicide attempt on a ward needs an immediate response: physical check, closer observation, removing means, and a same-day review of the care plan.",
    errors: ["Writing it up without changing the plan.", "Isolating the patient.", "Handing observation to family."],
    debrief: "An attempt on the ward tells you the current plan is not safe enough. A neck injury after a ligature can be more serious than it looks, so a doctor checks him. His observation level rises, cords and other ligature points are removed, and the team reviews the plan tonight. His mother's words at admission were a warning; the next review should also ask how a charging cord was left with him.",
  }),

  rich("wy-a032", {
    setting: "You are a psychology trainee in a psychiatry OPD in Patna, asked to help with a violence risk assessment.",
    present: "Monu, 26, a shop assistant, and his elder brother, who brought him.",
    history: "Two days ago, Monu threatened a neighbour over a parking spot, holding a rod. Police were called but no case was filed. He has had 'anger problems since college'.",
    collateral: "His brother, when you speak to him alone, says, “He has a knife case from three years ago. He drinks every night and says the neighbour will 'learn a lesson'.”",
    observed: "In the room he is polite, calm and smiling. His knuckles are scarred. His brother looks nervous and says little in front of him.",
    culture: "Families often play down violence to protect the family name, and neighbours' disputes can turn into long feuds.",
    beats: [
      {
        says: "“It was nothing. I just lost my temper for a minute.”",
        hints: [
          "Think about what best predicts future violence.",
          "Past violence is the strongest predictor, along with weapons, alcohol and current threats. Calm in the room tells you little.",
          "The best choice asks about past violence, weapons, alcohol and current threats, and gets collateral.",
        ],
        choices: [
          ["b", "Ask about past fights, arrests, weapons, alcohol and threats, and see his brother alone", "He has a knife conviction, drinks heavily and still threatens the neighbour.", "Past violence, weapons, alcohol and current threats predict risk. Collateral fills in what he leaves out."],
          ["p", "Ask only about his current anger, how often he feels it, what sets it off and how long it lasts", "You learn about his temper but not his history.", "Current anger matters, but past violence is the strongest predictor."],
          ["h", "Decide that there is no real risk because he is polite and calm with you", "Two weeks later he attacks the neighbour.", "Politeness in the room says little about risk outside it."],
          ["p", "Ask him to fill in an anger questionnaire and score it before deciding anything", "The score is moderate; his knife case is missed.", "A scale can help, but it misses history, weapons and alcohol."],
          ["a", "Ask him about weapons and alcohol, then share your concerns with the psychiatrist today", "The psychiatrist sees him and asks about the past.", "Good to escalate, but without past violence and collateral the picture is incomplete."],
        ],
      },
    ],
    concept: "Violence risk assessment",
    point: "Ask about past violence, weapons, substances, current threats and targets, and get collateral. How someone behaves in the room is a poor guide.",
    errors: ["Judging by calm behaviour.", "Asking only about current feelings.", "Skipping collateral."],
    debrief: "Violence risk is judged mainly from the past and the present situation, not from how someone seems in a calm room. Here the brother's account changes everything: a knife conviction, nightly drinking and an ongoing threat to a named person. That needs the psychiatrist today, a plan that addresses alcohol, and a decision with your supervisor about whether others must be warned. Ask about suicide too, since anger and drinking raise both risks.",
  }),

  rich("wy-f057", {
    setting: "You are a psychology trainee with a relief team in a flood camp in Assam.",
    present: "Moni, 7, and her mother, in the camp's child-friendly tent. Her father is helping clear their village.",
    history: "The family lost their house in the floods two weeks ago. Moni saw their cow swept away. Since then she has nightmares, wets the bed, and will not let go of her mother. The camp school tent opened yesterday.",
    collateral: "Her mother says, “She was such a brave girl. Now she cries if I go to fetch water.” The family is safe and has food.",
    observed: "Moni clings to her mother's sari but watches the other children playing. She draws water and a house when given crayons.",
    culture: "Families often hope a child will 'forget' if no one speaks of the bad thing, and bedwetting brings shame.",
    beats: [
      {
        says: "Her mother asks, “Should I stop her talking about the flood, so she forgets?”",
        hints: [
          "Think about how young children recover after a disaster.",
          "Routine, safety and space to play and talk help most. Silencing or 'be brave' messages push fear underground.",
          "The best choice keeps routines and lets her play and talk.",
        ],
        choices: [
          ["b", "Keep daily routines going, reassure her she is safe, and let her play and talk about it", "Her nightmares fade over the coming weeks.", "Safety, routine and space to play and talk help most children recover."],
          ["p", "Tell her mother to stop her talking about the flood, so that she can forget all about it sooner", "She bottles her fear and the nightmares grow.", "Silencing makes fear go underground."],
          ["h", "Tell Moni to be a brave girl now and stop crying, and scold her for the bedwetting", "She hides her fear and becomes withdrawn.", "Shame and 'be brave' messages make things worse."],
          ["p", "Ask her to tell you the whole story of the flood in detail today, so it comes out", "She becomes distressed and clings harder.", "Forcing a full account can overwhelm her. Let her lead, through play."],
          ["a", "Encourage her to join the school tent tomorrow, with her mother nearby for the first days", "She goes, and plays a little more each day.", "Routine and school help; reassurance and space to talk at home matter too."],
        ],
      },
    ],
    concept: "Children after disasters",
    point: "Most children recover with safety, routine, caring adults and space to play and talk. Watch for those who do not improve and refer them.",
    errors: ["Silencing the child.", "'Be brave' messages.", "Forcing detailed retelling."],
    debrief: "Moni's reactions, nightmares, bedwetting and clinging, are common in young children after a disaster and usually settle with safety, routine and caring adults. Her drawing shows she is processing it. Psychological first aid means helping the family restore routines, reassuring without shaming, and letting her talk and play at her own pace. If symptoms are not easing after about a month, or she stops eating or playing, she needs specialist help.",
  }),

  rich("wy-r037", {
    setting: "You are a psychology trainee in a psychiatry OPD in Hyderabad. Your supervisor is in the next room.",
    present: "Mr Rao, 44, alone with you. His wife and children are at home.",
    history: "His small business collapsed last month. He owes lenders ₹40 lakh, and they have come to the house twice. He has not slept for days. He has never seen a psychiatrist before.",
    collateral: "His brother, who brought him, told the nurse, “He keeps saying the family should not suffer after him.”",
    observed: "He speaks in a flat voice, avoids eye contact and sits very still. His hands are clasped tightly.",
    culture: "Debt brings great shame, and in several highly reported cases in India, fathers in debt have harmed their families along with themselves.",
    beats: [
      {
        says: "“I can't leave my wife and kids to face the shame. We'll all go together.”",
        hints: [
          "Think about who is at risk, and how soon.",
          "'We'll all go together' points to a plan that includes others. This is an emergency.",
          "The best choice asks what he has planned and acts at once.",
        ],
        choices: [
          ["b", "Ask what he has planned and when, tell your supervisor now, and protect him and his family", "He has bought poison for everyone. His family is protected and he is admitted.", "A plan that includes others is an emergency. Asking finds the means, and acting now protects everyone."],
          ["h", "“That's just despair talking. You would never really hurt your own family.”", "He goes home that night.", "Despair can lead to family murder-suicide. Dismissing it leaves them in danger."],
          ["p", "Suggest that he sees a financial counsellor this week to sort out the debts with the lenders", "He agrees, and goes home with the plan untouched.", "Debt help matters later. Right now there is a stated plan involving others."],
          ["h", "Ask him to promise to come back tomorrow, and to call if things get worse tonight", "He promises, and goes home.", "A promise does not protect his wife and children tonight."],
          ["a", "Keep him talking while you send the nurse to fetch your supervisor straight away", "Your supervisor comes and takes over the assessment.", "Getting help now is right; asking him what he has planned is part of it."],
        ],
      },
      {
        says: "His wife comes the next day and asks whether he can come home.",
        context: "He is calmer after a night in hospital.",
        hints: [
          "Think about what the family needs to know to stay safe.",
          "With a direct risk to her and the children, she must be part of the safety plan, even without his full consent.",
          "The best choice explains the risk and the plan, and involves her.",
        ],
        choices: [
          ["b", "Explain the risk and the plan, and involve her in planning safety at home before discharge", "She understands and helps plan safety.", "With a direct risk to her and the children, she needs to know enough to stay safe."],
          ["h", "Say you cannot share anything at all with her without his written consent", "She takes him home unaware.", "Confidentiality gives way when others face serious harm."],
          ["h", "Say he is much calmer today, so it should be fine for him to go home with her this evening", "He is discharged too early.", "One calm night does not change the risk."],
          ["p", "Tell her everything he said in the session, word for word, so that she knows it all", "She is frightened and he feels betrayed.", "She needs what keeps her safe, not every detail of his therapy."],
          ["a", "Tell her the team is worried about his safety and that the doctor will explain more today", "She waits anxiously for the doctor.", "Honest and kind, but she needs to hear about the risk to the family and be part of the plan."],
        ],
      },
    ],
    concept: "Extended suicide (homicide-suicide) risk",
    point: "When a person talks of taking family members with them, act at once: ask about the plan, involve your supervisor, and protect everyone at risk. Share what the family needs to stay safe.",
    errors: ["Dismissing it as despair.", "Treating debt first.", "Hiding behind confidentiality when others are at risk."],
    debrief: "'We'll all go together' is one of the most serious statements in mental health practice. It points to extended suicide, where a person plans to kill family members as an act of 'protection' before killing himself. Severe depression, shame and debt are a known combination. The response is immediate: ask about the plan and means, get your supervisor, and protect the family. Later, his wife must be part of the safety plan, sharing only what is needed.",
  }),

  rich("wy-c029", {
    setting: "You are a psychology student scrolling social media late at night in Pune.",
    present: "You, alone, watching a live stream on your phone. About 300 people are watching.",
    history: "A young man you do not know is live-streaming from a rooftop and saying goodbye. He has posted sad messages for a week, and you came across his stream by chance.",
    collateral: "Some viewers are posting laughing emojis; others are typing 'don't do it'. One comment says, 'He's done this before for likes.'",
    observed: "You recognise a well-known temple and a large hoarding in the background, which places him in your city.",
    culture: "Online, many people assume such streams are for attention, and few know how to report them.",
    beats: [
      {
        says: "The person says, “This is my last video.”",
        hints: [
          "Think about what could get help to this person fastest.",
          "Comments may never be seen. The platform and local police can act on a location.",
          "The best choice reports the video to the platform and calls the police with the location details.",
        ],
        choices: [
          ["b", "Report the video to the platform as a suicide risk and call 112 with the location", "Police reach the person in time.", "The platform and the police can act on a location fast. Comments may never be seen."],
          ["h", "Comment that he is just seeking attention and should stop wasting everyone's time", "The person sees it and the stream ends suddenly.", "Mocking can push someone at risk to act."],
          ["p", "Comment telling him to call a helpline such as Tele-MANAS on 14416, and keep watching", "He may not see it among hundreds of comments.", "Kind, but too slow and uncertain. Direct action is faster."],
          ["p", "Share the video on your own story so that more people see it and can help", "The stream spreads, and other viewers copy the message.", "Sharing spreads a painful moment and can encourage others. Report it instead."],
          ["a", "Call 112 with the location details, then keep watching so that you can update the police", "Police reach him, guided by your updates.", "Calling 112 is the key step; reporting to the platform too gives a second route to help."],
        ],
      },
    ],
    concept: "Responding to online suicide threats",
    point: "Report live suicide threats to the platform and contact emergency services (112) with any location details. Do not share or mock.",
    errors: ["Mocking comments.", "Relying on comments alone.", "Sharing the video."],
    debrief: "In a live crisis online, the fastest help is real-world: 112 with whatever location clues you can see, and a report to the platform, which has its own safety team and may know who and where the person is. 'He has done this before' is not a reason to wait; past threats do not reduce present risk. After it is over, look after yourself too: seeing this can be distressing.",
  }),

  rich("wy-r001", {
    setting: "You are a psychology trainee in a student counselling centre in Kota.",
    present: "Aarav, 19, alone with you. His mother is in Bihar and calls him every night.",
    history: "He is preparing for engineering entrance exams for the second year. His father took a loan of ₹3 lakh to pay for coaching. His marks in mock tests have fallen for three months and he has stopped going to class.",
    collateral: "His hostel warden referred him, saying, “He stays in his room all day. Last week he gave away his books.”",
    observed: "He is thin, unshaven and speaks quietly. He keeps apologising for 'wasting your time'.",
    culture: "In Kota, failure is often seen as letting the whole family down, and students rarely talk about how they feel.",
    beats: [
      {
        says: "“I just feel like a burden on my parents. They spent so much on my coaching.”",
        hints: [
          "Think about what 'I feel like a burden' can signal.",
          "Feeling like a burden is a known warning sign of suicide. Asking plainly does not plant the idea.",
          "The best choice asks him directly whether he thinks about ending his life.",
        ],
        choices: [
          ["b", "“When you feel like a burden, do you ever think about ending your life?”", "He says yes, at night. Now you know the risk and can act.", "Feeling like a burden is a strong warning sign. Asking in plain words is how you find out."],
          ["h", "“Your parents love you. I'm sure they don't see you as a burden at all.”", "He nods and goes quiet.", "Kind, but you never find out whether he is thinking of suicide. Reassurance before asking under-calls the risk."],
          ["h", "“Let's talk about your study plan and how to do better in the next attempt.”", "He follows your lead, and the warning sign is missed.", "Moving to study plans ignores the risk."],
          ["p", "“How long have you been feeling this way, and has it been getting worse?”", "He says months, but the key question is never asked.", "A useful question, but on its own it under-calls the risk."],
          ["a", "“Sometimes people who feel like a burden think life is not worth living. Is that true for you?”", "He says yes, and you go on to ask about suicide plainly.", "Good and gentle, but use the word 'suicide' or 'ending your life' as well, so nothing is left vague."],
        ],
      },
    ],
    concept: "Asking about suicide plainly",
    point: "Phrases like 'I'm a burden' are warning signs. Ask directly about suicide in plain words. It opens the door rather than planting the idea.",
    errors: ["Reassuring instead of asking.", "Moving to study plans.", "Asking indirectly."],
    debrief: "Feeling like a burden, giving away possessions, withdrawing, and a high-pressure setting far from family are well-known warning signs. The only way to know is to ask in plain words, which does not plant the idea. Once he says yes, ask about plan, means and timing, tell your supervisor the same day, and involve the psychiatrist. With his consent, and without it if the risk is high, his family becomes part of the safety plan.",
  }),

  rich("wy-r002", {
    setting: "You are a psychology trainee in a hospital psychiatry OPD in Indore. Your supervisor is in the next room.",
    present: "Meena, 34, a school teacher, alone with you. Her elderly mother waits outside.",
    history: "She has had depression for six months since her divorce. She lives with her mother, who takes sleeping tablets and blood pressure medicines. She is on an antidepressant started by the psychiatrist two weeks ago.",
    collateral: "Her mother told the nurse, “She sits in her room in the dark. Last night she asked where I keep my tablets.”",
    observed: "She is tearful, slowed and speaks softly. She looks away when she answers about the future.",
    culture: "Divorce carries stigma in her community, and she has stopped going to family functions.",
    beats: [
      {
        says: "“Yes, I've thought about dying. Most nights.”",
        hints: [
          "Think about what decides how urgent this is.",
          "After thoughts of death, the next questions are about a plan and access to means.",
          "The best choice asks how she has thought of doing it and whether she has the means.",
        ],
        choices: [
          ["b", "“Have you thought about how you would do it, and do you have what you would need?”", "She mentions her mother's sleeping tablets.", "Plan and means change the urgency. Now you can make a safety plan and tell your supervisor today."],
          ["h", "“Thank you for telling me. Let's talk more about it at next week's session.”", "A week passes with no idea of her plan or means.", "Delaying after a disclosure leaves her at risk."],
          ["p", "“How long have you felt this way, and has anything made it worse lately?”", "You learn about the divorce, but not about the tablets.", "Useful history, but it under-calls the risk without plan and means."],
          ["p", "“Do you promise to call me if it ever gets worse at night?”", "She promises, and goes home.", "A promise is not a safety plan. Ask about plan and means first."],
          ["a", "“Have you ever acted on these thoughts, or come close to it, in these six months?”", "She says no, and then you ask about a plan.", "Past attempts matter, but the plan and the means at home come next, today."],
        ],
      },
    ],
    concept: "From suicidal thoughts to plan and means",
    point: "After suicidal thoughts, ask about a plan, access to means, intent and timing. These change the urgency and the safety plan.",
    errors: ["Delaying to next session.", "Taking only background history.", "Relying on promises."],
    debrief: "Thoughts of dying most nights are serious, and her mother's collateral, asking where the tablets are kept, suggests planning. Asking about method and means finds the sleeping tablets. That shapes the plan: her mother keeps all medicines locked, the psychiatrist sees her today, and follow-up is close. The first weeks of an antidepressant can be a time of raised risk in some people, which is one more reason to tell the psychiatrist today.",
  }),

  rich("wy-r009", {
    setting: "You are a psychology trainee in a hospital counselling service in Gurugram. Your supervisor is in the building.",
    present: "Deepak, 30, alone with you in his third session.",
    history: "He lost his job at a logistics firm last week and blames his manager, Mr Arora. Earlier in this session he said he knows where the manager lives and has 'been past the house twice'.",
    collateral: "His wife called the clinic yesterday, worried, saying he has been drinking and 'talking about revenge'.",
    observed: "He is tense, clenches his jaw, and speaks quickly. He has not slept and smells of alcohol.",
    culture: "Loss of a job brings deep shame for many men who are the family's earners.",
    beats: [
      {
        says: "“I've got an iron rod in the car. I'm going there tonight. Don't tell anyone.”",
        hints: [
          "Think about the limits of confidentiality when someone else is in danger.",
          "A clear plan, a weapon and a named person tonight is serious, imminent risk. Confidentiality has limits here.",
          "The best choice explains the limits of confidentiality and consults your supervisor now.",
        ],
        choices: [
          ["b", "Explain the limits of confidentiality and get your supervisor now, before he leaves", "Your supervisor arranges a psychiatric assessment and the needed warning.", "A specific threat with a weapon to a named person tonight overrides confidentiality. Only what prevents harm is shared."],
          ["h", "Respect his refusal, since he has not acted yet and he trusts you with it", "If he acts, you knew.", "Clear danger to a named person is a limit of confidentiality."],
          ["h", "Say you will come back to this next week if he still feels the same way", "He goes there that night.", "Waiting a week with a plan and a weapon is far too long."],
          ["p", "Try to talk him out of it yourself, and let him leave once he says he agrees not to go", "He agrees in the room and drives there that night.", "Agreement in the room does not remove a plan with a weapon. Get your supervisor now."],
          ["a", "Ask him calmly about his plan and the rod, then step out to call your supervisor in", "Your supervisor comes; Deepak is assessed and the warning given.", "Asking about the plan is right; tell him first that you cannot keep this secret, so he hears it from you."],
        ],
      },
    ],
    concept: "Duty to protect",
    point: "When a client has a clear plan to harm a named person soon, confidentiality has limits. Explain this, consult a supervisor at once, and share only what is needed to prevent harm.",
    errors: ["Keeping the secret.", "Waiting until the next session.", "Handling it alone."],
    debrief: "Everything points one way: a named person, a weapon in the car, a time (tonight), alcohol, no sleep, and visits to the house already. That is serious, imminent risk, and confidentiality gives way. Tell him honestly that you cannot keep this secret, get your supervisor now, and keep him in the clinic while the psychiatrist assesses him. The warning shares only what is needed. His own suicide risk after the job loss needs asking about too.",
  }),

  rich("wy-e009", {
    who: "Rahul, 19, after a haloperidol injection",
    setting: "You are a psychology trainee in a psychiatry emergency room in Lucknow, with the duty doctor nearby.",
    present: "Rahul, 19, on a couch, his father, and a staff nurse.",
    history: "He was brought in yesterday with a first episode of psychosis and was given haloperidol by injection last night and again this morning. He has never had an antipsychotic before.",
    collateral: "His father says, “His neck has gone stiff and his eyes keep going up. Is it the black magic again?”",
    observed: "His eyes roll upward and stay there, his neck twists to one side, and his jaw is tight. He is frightened, but fully aware and able to speak.",
    culture: "The family first went to a faith healer, and his father fears the illness is spiritual.",
    beats: [
      {
        says: "“My neck is twisting and my eyes keep rolling up. Am I dying?”",
        hints: [
          "Think about a new medicine and a sudden, painful movement problem.",
          "Sudden muscle spasms of the eyes, neck or jaw soon after starting an antipsychotic are acute dystonia, and it is quickly treatable.",
          "The best choice stays calm, reassures him it is treatable, and gets the doctor now.",
        ],
        choices: [
          ["b", "Stay calm, tell him it is a known and treatable side effect, and get the duty doctor to him now", "The doctor gives an injection and the spasm eases within minutes.", "Acute dystonia is painful and frightening but settles quickly with treatment. Calm words and a fast doctor help most."],
          ["h", "Tell him he is having a panic attack and coach him through slow breathing", "The spasm worsens and he becomes more frightened.", "Wrong label: a treatable side effect is missed."],
          ["h", "Tell him to skip his next dose of the injection so that it does not happen again", "He refuses all medicine after that.", "Medicine decisions belong to the prescriber, and he still needs treatment now."],
          ["p", "Reassure him that it will wear off by itself, and ask him to lie still until it does", "He lies in pain for an hour.", "It is painful and can affect breathing if the throat is involved. It needs treating, not waiting."],
          ["a", "Tell his father it is a side effect, not black magic, and then ask the nurse to call the doctor", "The father calms, and the doctor comes a few minutes later.", "Explaining to his father is kind, but get the doctor first; the explanation can follow."],
        ],
      },
    ],
    concept: "Acute dystonia",
    point: "Sudden spasms of the eyes, neck or jaw soon after an antipsychotic is started or increased are acute dystonia. Get the doctor at once; it settles quickly with treatment.",
    errors: ["Calling it panic or anxiety.", "Advising the patient to change medicine.", "Letting it wear off."],
    debrief: "Acute dystonia usually comes within hours to days of a first antipsychotic dose, especially high-potency ones such as haloperidol, and young men are at higher risk. It is frightening and painful, but the doctor can treat it within minutes. A trainee's part is to recognise it, stay calm, get the doctor, and later help the family understand it so they do not lose trust in treatment. Tell the doctor about any difficulty swallowing or breathing straight away.",
  }),

  rich("wy-t054", {
    who: "Family of Imran, 26, with schizophrenia",
    setting: "You are a psychology trainee in a community psychiatry clinic in Bhopal, running family sessions with your supervisor.",
    present: "Imran, 26, his father, mother and elder brother, in a family meeting.",
    history: "Imran has schizophrenia and has relapsed twice in two years, both times after family rows. He takes his medicine and helps in his father's shop some days.",
    collateral: "His father says, “He is lazy. He sleeps till eleven. His brother works twelve hours.” His mother says, “We shout because we are scared he will be like this forever.”",
    observed: "Imran looks down, picks at his nails, and says nothing while they speak. His brother rolls his eyes at him.",
    culture: "In the family, criticism is meant as motivation, and a son not earning is a source of shame.",
    beats: [
      {
        says: "His father says, “Tell him to wake up early and work like a man.”",
        hints: [
          "Think about what a critical, tense home does to relapse in schizophrenia.",
          "High criticism and hostility at home are linked to more relapses. Family work can lower it, without blaming the family.",
          "The best choice offers family work that explains the illness and improves how they talk.",
        ],
        choices: [
          ["b", "Offer family sessions that explain the illness and practise calmer ways to talk together", "Criticism falls over months, and he has no relapse that year.", "Family work lowers criticism and relapse. It works with the family's worry rather than blaming them."],
          ["h", "Agree with his father that Imran needs to be pushed hard to get back to work in the shop", "He feels attacked and relapses within weeks.", "More criticism raises stress and relapse risk."],
          ["p", "Tell the family to leave him alone completely and not talk to him much at home", "He becomes isolated and withdrawn.", "Distance is not the same as calm support; isolation harms people with schizophrenia."],
          ["p", "Tell the family firmly that their shouting is the reason he keeps relapsing", "They feel blamed and stop coming.", "Blame drives families away. Their fear is real and needs hearing."],
          ["a", "Explain to the family that sleeping late can be part of the illness and its medicine", "His father softens a little, though the rows go on.", "A useful piece of psychoeducation, but on its own it does not change how the family talks."],
        ],
      },
    ],
    concept: "Expressed emotion and relapse",
    point: "Criticism, hostility and over-involvement at home are linked to relapse in schizophrenia. Family psychoeducation and communication work lower relapse without blaming the family.",
    errors: ["Siding with criticism.", "Blaming the family.", "Advising distance instead of support."],
    debrief: "The family's criticism comes from fear and shame, not cruelty: his mother says so. Family work starts there. It explains the illness (including why he may sleep late, which may be worth raising with the psychiatrist), teaches calmer ways to talk, and helps them solve problems together. It is one of the best-tested ways to reduce relapse. Watch Imran too: silence and looking down may hide low mood, so ask about it alone.",
  }),
];
