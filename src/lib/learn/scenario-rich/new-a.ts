import type { Scenario } from "../scenarios";
import { fresh } from "./make";

/** New deep cases on gaps in the bank, set A: crisis calls, families and treatment, minors and the law. */
export const NEW_A: Scenario[] = [
  fresh(
    "wy-x001",
    { area: "crisis", topic: "Crisis call from a bridge", noteId: "suicide", moduleId: "suicide", difficulty: 4, exams: "UMS", objective: "Stay with a caller at imminent risk and get help to them", who: "Caller, about 30, at night" },
    {
      setting: "You are a psychology trainee answering calls on a state mental health helpline at night, with a supervisor on the floor.",
      present: "A man who will not give his name, on the phone. You can hear traffic and wind. Your supervisor is two desks away.",
      history: "It is 1:20 am. He says he lost his job three months ago and his wife has taken their son to her parents. He has been drinking since evening. He called because 'someone should know'.",
      collateral: "There is no caller ID on your screen. He mentions he can see 'the lights of the station from here'.",
      observed: "His speech is slurred and slow. He goes silent for long stretches, then says sorry. He says he is sitting on the railing of a bridge.",
      culture: "He says men in his family 'do not cry' and that his father would be ashamed of him.",
      beats: [
        {
          says: "“I just wanted to say goodbye to someone. I'm on the bridge now.”",
          hints: [
            "Think about what matters most in the next five minutes.",
            "He is at the means right now, drinking, and has called out. Keeping him talking and finding where he is come before anything else.",
            "The best choice keeps him on the line, gently asks where he is, and gets help sent.",
          ],
          choices: [
            ["b", "Keep him talking calmly, ask gently where he is, and have your supervisor call 112 with it", "He names the bridge; police reach him while you are still talking.", "At imminent risk, staying connected and getting his location to emergency services is what saves life."],
            ["h", "Tell him firmly that suicide is not the answer and that he must think of his little son", "He says you do not understand and hangs up.", "Lecturing or guilt pushes him away at the moment he reached out."],
            ["p", "Give him the numbers of a counsellor near his home and ask him to call them in the morning", "He thanks you and the line goes quiet.", "A referral for tomorrow under-calls the risk. He is on the bridge now."],
            ["p", "Ask him to promise you he will climb down and go home, and end the call when he agrees", "He agrees, and you never find out if he did.", "A promise is not safety, and ending the call loses him."],
            ["a", "Keep him talking about his son and his reasons for living, and ask him to step back from the edge", "He steps back onto the footpath, but you still do not know where he is.", "Reasons for living help, but without his location no one can reach him if he changes his mind."],
          ],
        },
        {
          says: "“Okay. I've climbed down. I'm sitting on the footpath.”",
          context: "Police are on the way. He is still drinking from a bottle.",
          hints: [
            "Think about whether the risk is over now.",
            "Climbing down lowers the immediate danger, but he is drunk, alone and near the means.",
            "The best choice stays on the line until help arrives and plans the next steps with him.",
          ],
          choices: [
            ["b", "Stay on the line until the police reach him, and ask him to go to hospital with them", "He agrees and is seen in the emergency room.", "The risk is lower, not gone. Staying connected until someone is with him, and a same-night assessment, close the gap."],
            ["p", "Thank him warmly for climbing down, and end the call so that the line is free for other callers", "When the police arrive, he has gone.", "Ending the call too early leaves him alone, drunk and near the bridge."],
            ["h", "Tell him he wasted police time and that the helpline is only for real emergencies", "He throws the phone and walks away.", "Shame raises risk and stops him seeking help again."],
            ["a", "Ask for his wife's number so that you can call her and ask her to come for him", "She is far away, but agrees to call him.", "Family can help, but someone needs to be with him now; stay on until the police arrive."],
          ],
        },
      ],
      concept: "Imminent risk on a crisis line",
      point: "When a caller is at the means, keep them talking, find their location, and get emergency help to them. Stay connected until someone is physically with them.",
      errors: ["Lecturing or using guilt.", "Ending the call once the person seems safer.", "Offering a referral for later when the risk is now."],
      debrief: "On a crisis line you cannot reach the person, so the work is to keep them connected and get someone to them. Calm, warm talk, a gentle question about where he is, and a supervisor calling 112 with each clue run side by side. Climbing down is a turning point, not the end. Alcohol, job loss, separation and shame all keep the risk high tonight, so a same-night assessment is needed.",
    },
  ),

  fresh(
    "wy-x002",
    { area: "crisis", topic: "Third-party crisis call", noteId: "suicide", moduleId: "suicide", difficulty: 3, exams: "CUMS", objective: "Guide a relative through a suicide emergency at home", who: "Mother of Karan, 17" },
    {
      setting: "You are a psychology trainee on a hospital helpline in Nashik during the evening shift.",
      present: "Mrs Jadhav, on the phone, standing outside her son's locked bedroom. Her husband is at work across town.",
      history: "Karan, 17, failed two board exam subjects today. He has been withdrawn for a month and stopped playing cricket. Half an hour ago he shouted 'I am finished' and locked his door.",
      collateral: "His mother says the bottle of pesticide for the terrace plants is missing from the balcony. His phone is switched off.",
      observed: "She is crying and speaking fast. She says there is no sound from the room and he does not answer.",
      culture: "Exam results carry great weight in the family, and his father had said he would be 'ashamed' if Karan failed.",
      beats: [
        {
          says: "“He won't open the door. Should I wait for his father to come home?”",
          hints: [
            "Think about how fast this could become fatal.",
            "A locked room, no response, a missing pesticide and a stated wish to die mean a possible poisoning now.",
            "The best choice gets the door opened and emergency help on the way at once.",
          ],
          choices: [
            ["b", "Tell her to get neighbours to open the door now and to call 112 for an ambulance", "Neighbours break the lock; he has swallowed pesticide and reaches hospital in time.", "Pesticide poisoning can kill quickly. Getting into the room and getting an ambulance cannot wait."],
            ["h", "Tell her to wait calmly outside the door until his father gets home and can decide", "An hour is lost.", "Waiting under-calls a possible poisoning that may already be happening."],
            ["p", "Ask her to keep knocking and talking to him through the door until he agrees to open it for her", "There is still no answer after twenty minutes.", "Talking through the door may help a little, but if he has swallowed poison, minutes matter."],
            ["p", "Ask her to describe his mood over the last month and how the exams went for him", "You get a good history while he lies inside.", "History can come later. Safety comes first."],
            ["a", "Tell her to break the door open herself now, and to call you back once she is inside", "She gets in and finds him drowsy; then she calls 112.", "Getting in is right, but call the ambulance now as well, and stay on the line with her."],
          ],
        },
      ],
      concept: "Suicide emergency at home",
      point: "With a locked room, no response and missing means, treat it as an attempt in progress: get into the room and call an ambulance at once. Bring the poison container to hospital.",
      errors: ["Waiting for another family member.", "Taking a history first.", "Trying only to talk through the door."],
      debrief: "Every detail points to an attempt in progress: a stated wish to die, a missing pesticide, a locked door and silence. The helper's job is to direct fast, practical action: get the door open, call 112, keep the container for the doctors, and do not give salt water or try to make him vomit. Once he is safe, the family will need support, and his father's words about shame will need gentle work.",
    },
  ),

  fresh(
    "wy-x003",
    { area: "child-family", topic: "Family split over treatment before a marriage", noteId: "schizophrenia", moduleId: "psychosis", difficulty: 4, exams: "UMS", objective: "Hold the line on safe treatment when a family disagrees", who: "Pooja, 24, and her parents" },
    {
      setting: "You are a psychology trainee in a psychiatry OPD in Surat, working with the treating psychiatrist.",
      present: "Pooja, 24, her mother and her father, in a family session. The psychiatrist joins at the end.",
      history: "Pooja has schizophrenia and has been well for a year on medicine after one admission. Her marriage has been fixed for next month. The groom's family has not been told about her illness.",
      collateral: "Her father says, “Stop the tablets now so no one sees them. She is fine.” Her mother says, “Last time she stopped, she did not sleep for a week and ran out of the house.”",
      observed: "Pooja is quiet and well, looks between her parents, and says she is scared of both relapse and the wedding being cancelled.",
      culture: "Mental illness is often hidden before marriage for fear of stigma. Families may see medicine as proof of 'madness'.",
      beats: [
        {
          says: "Her father says, “You are the counsellor. Tell her to stop the medicine.”",
          hints: [
            "Think about whose decision medicine is, and what you know about relapse.",
            "Stopping medicine suddenly after one episode carries a high risk of relapse. Medicine decisions are the psychiatrist's, with Pooja.",
            "The best choice explains the relapse risk, brings it to the psychiatrist, and keeps Pooja at the centre.",
          ],
          choices: [
            ["b", "Explain that stopping risks relapse, that it is for Pooja and the psychiatrist, and ask her view", "Pooja says she wants to stay well. The psychiatrist joins and plans with the family.", "Medicine decisions are hers and the psychiatrist's. Naming the risk and asking her view keeps her at the centre."],
            ["h", "Agree with her father that she seems well enough to stop the tablets for the wedding month", "She relapses two weeks after the wedding.", "A psychologist never advises stopping medicine, and stopping now carries a real risk of relapse."],
            ["p", "Tell the father that hiding her illness from the groom's family is wrong and unethical", "He walks out of the session angry.", "The disclosure question matters, but lecturing him loses the family."],
            ["p", "Stay out of it and say that the family must decide this between themselves", "Her father decides, and she stops the tablets.", "Staying silent leaves a vulnerable young woman to a decision that may harm her."],
            ["a", "Suggest they ask the psychiatrist about a simpler once-daily dose that is easier to keep private", "The psychiatrist reviews her medicine and the family is calmer.", "Raising it with the psychiatrist is right, but Pooja's own view and the relapse risk need saying too."],
          ],
        },
      ],
      concept: "Family conflict over treatment",
      point: "When a family wants medicine stopped, explain the relapse risk, bring the decision to the psychiatrist and the patient, and keep the patient's own voice at the centre.",
      errors: ["Advising a medicine change yourself.", "Lecturing the family about disclosure.", "Leaving the decision to the most powerful family member."],
      debrief: "This case sits between love and fear: her father fears stigma, her mother fears relapse, and Pooja fears both. A psychologist's role is to name the relapse risk honestly, keep the medicine decision with Pooja and the psychiatrist, and give her a voice. Disclosure to the groom's family is a real ethical question, and the team can help the family think it through over time, without forcing it today.",
    },
  ),

  fresh(
    "wy-x004",
    { area: "liaison", topic: "Family wants a forced pickup to a rehab centre", noteId: "substance", moduleId: "substance", difficulty: 4, exams: "UMS", objective: "Protect rights when a family wants forced de-addiction", who: "Family of Gurpreet, 32" },
    {
      setting: "You are a psychology trainee in a government de-addiction centre in Ludhiana.",
      present: "Gurpreet's mother and elder brother, in your room. Gurpreet is not with them.",
      history: "Gurpreet, 32, has used heroin ('chitta') for four years and has overdosed once. He has come to the centre twice and left each time. He is working part time and living at home.",
      collateral: "His brother says, “A private centre will send men at night to pick him up and keep him for six months. Just write that he needs it.”",
      observed: "His mother is exhausted and tearful. His brother has the private centre's card and a fee of ₹60,000 already paid.",
      culture: "Some private 'nasha mukti' centres in the region hold people against their will, and families see them as the only hope.",
      beats: [
        {
          says: "His brother says, “He will never agree. They have to take him by force.”",
          hints: [
            "Think about his rights, and what actually helps people with opioid use.",
            "Forced pickup and detention outside the law breach his rights, and he may overdose when released. Safer, voluntary options work better.",
            "The best choice explains the risks, offers evidence-based options and how to bring him in.",
          ],
          choices: [
            ["b", "Explain the dangers of forced pickup, offer treatment at the centre, and plan how to invite him", "The family invites him to a joint session; he agrees to start.", "Forced detention breaches his rights and raises overdose risk on release. Voluntary, proven treatment works better."],
            ["h", "Write the note they ask for, saying that he needs six months of residential treatment", "He is taken at night and beaten at the centre.", "You would be supporting illegal detention that breaches the Mental Healthcare Act."],
            ["p", "Tell them it is their family matter and that the centre cannot advise them either way", "They go ahead with the pickup.", "Staying out leaves him at risk of harm and illegal detention."],
            ["p", "Tell them firmly that they are breaking the law and that you will report them", "They leave and avoid the centre.", "Warning them is fair, but a threat loses the family who could help bring him in."],
            ["a", "Teach the family calmer ways to talk with him that make treatment more likely, and give overdose advice", "They feel less helpless and try a calmer talk at home.", "Family skills and overdose advice help, but they need to hear clearly why forced pickup is dangerous."],
          ],
        },
      ],
      concept: "Rights in addiction treatment",
      point: "People with substance use disorders have the right to consent to treatment. Forced pickups and long detention outside the Mental Healthcare Act's admission rules are unlawful and dangerous. Offer proven, voluntary treatment and help families bring the person in.",
      errors: ["Writing notes to support forced detention.", "Leaving the family alone with the decision.", "Threatening the family instead of helping them."],
      debrief: "The family is desperate and has been sold a promise. Picking him up by force and holding him for months does not follow the Mental Healthcare Act, which allows admission without consent only after assessment, for limited periods, in a registered centre, with Review Board oversight. Taking or confining an adult by force can also be a crime, and such centres often involve abuse. They also carry a hidden danger: after weeks without opioids, tolerance falls and overdose risk on release is high. Opioid substitution with buprenorphine or methadone, prescribed by the doctors, and family skills that improve engagement, are the evidence-based route.",
    },
  ),

  fresh(
    "wy-x005",
    { area: "child-family", topic: "A minor discloses sexual activity", noteId: "child", moduleId: "ethics-law", difficulty: 5, exams: "UMDS", objective: "Apply POCSO reporting with care for the young person", who: "Sana, 16, in a school counselling session" },
    {
      setting: "You are a psychology trainee placed as a school counsellor in Jaipur, supervised by the school's senior counsellor.",
      present: "Sana, 16, a Class 11 student, alone with you in the counselling room.",
      history: "She came for exam stress. In the third session she says she has been in a relationship with a 23-year-old man from her coaching class for six months, and they have had sex. She says it is 'her choice'.",
      collateral: "Her class teacher mentioned she has been missing coaching and coming home late.",
      observed: "She is calm but watchful, and asks twice whether 'this stays here'. She has a new expensive phone she says he gave her.",
      culture: "Her family would be furious, and she fears being pulled out of school and married off.",
      beats: [
        {
          says: "“You can't tell anyone. It's my life, and I'm not a child.”",
          hints: [
            "Think about what the law says about sexual activity with anyone under 18.",
            "Under POCSO, any sexual activity with a person under 18 must be reported, whatever she says about consent. The report goes to the police or the SJPU.",
            "The best choice is honest with her, reports without delay with your supervisor, and keeps supporting her.",
          ],
          choices: [
            ["b", "Tell her honestly you must report this, inform your supervisor, and report to the police or SJPU today", "The report is made that day; she is angry but keeps coming to see you.", "POCSO requires a report of any sexual activity with a minor, without delay, to the police or SJPU. Honesty keeps her trust."],
            ["h", "Promise to keep it confidential, since she says it is her choice and she is nearly an adult", "Months later, she is pregnant and the man has left.", "Not reporting is an offence under POCSO, and leaves her at risk of exploitation."],
            ["p", "Call her parents first and let them decide whether the police should be told", "Her parents beat her and stop her schooling.", "Reporting is not the family's decision, and telling them first can put her at risk."],
            ["p", "Tell her you will report it next week, after you have had time to talk it through", "She is pressured by the man to stop coming.", "The law expects a prompt report; delay leaves her exposed."],
            ["a", "Explain the limits of confidentiality, then speak to your supervisor today about how to make the report", "Your supervisor wants to wait and talk to the family first, and the report slips to the next day.", "Good first steps, but the duty to report is yours too. Make sure it reaches the police or SJPU without delay, even if others hesitate."],
          ],
        },
      ],
      concept: "POCSO mandatory reporting",
      point: "Any sexual activity with a person under 18 must be reported under POCSO to the police or the Special Juvenile Police Unit, without delay. Tell the young person honestly, involve your supervisor, and keep supporting her.",
      errors: ["Keeping the secret because she says she consented.", "Letting the family decide.", "Delaying the report."],
      debrief: "This is hard because Sana sees it as love and choice. But the law in India treats any sexual activity with a person under 18 as an offence under POCSO, and the age gap, the gifts and the secrecy are also signs of grooming. Reporting is mandatory, and failing to report is itself an offence. The report goes to the police or SJPU without delay. Tell her honestly what will happen, why, and that you will stay with her through it. Her safety at home after the report needs planning too.",
    },
  ),

  fresh(
    "wy-x006",
    { area: "child-family", topic: "Teen self-harm and telling parents", noteId: "suicide", moduleId: "suicide", difficulty: 4, exams: "UMS", objective: "Share risk with parents without losing the young person", who: "Arjun, 15, in a clinic session" },
    {
      setting: "You are a psychology trainee in a child and adolescent psychiatry clinic in Bengaluru.",
      present: "Arjun, 15, alone with you for part of his second session. His father waits outside.",
      history: "He was referred for falling marks and irritability. Today he shows you cuts on his forearm, some fresh, made with a sharpener blade over three months. He says he once thought of jumping from the school terrace.",
      collateral: "His father told you at intake that Arjun 'just needs discipline' and has taken his phone away for a month.",
      observed: "The cuts are shallow but many. He is tearful and rolls his sleeve down quickly when someone passes the door.",
      culture: "He fears his father's anger more than anything, and says his father will 'kill him' if he finds out.",
      beats: [
        {
          says: "“Please don't tell my dad. He will go mad.”",
          hints: [
            "Think about the limits of confidentiality with a minor at risk.",
            "Self-harm with thoughts of suicide in a 15-year-old means his parents must be involved in keeping him safe. How you do it matters.",
            "The best choice is honest about what must be shared, plans with him how, and checks his safety at home.",
          ],
          choices: [
            ["b", "Explain his father must know he is at risk, plan with him how to say it, and check home is safe", "Together you tell his father, who is shocked but agrees to a safety plan.", "Risk to a minor must be shared with parents. Planning it with him keeps his trust and his safety."],
            ["h", "Promise to keep it between the two of you, as long as he promises you that he will stop cutting", "Two weeks later he is brought in after an attempt.", "A minor at risk cannot be kept safe in secret, and promises are not a plan."],
            ["p", "Call his father in straight away and tell him everything you have seen, without warning Arjun", "Arjun shuts down and refuses to speak again.", "Sharing is needed, but doing it without him breaks trust and may raise risk at home."],
            ["p", "Tell him you will think about whether to tell his father and decide by the next session", "He goes home with the blade and no plan.", "Delay under-calls the risk. The decision about sharing is needed today."],
            ["a", "Ask your supervisor to join now, and plan together with Arjun how his father will be told", "Your supervisor helps you tell his father, and a review is booked this week.", "Bringing in your supervisor is good; his safety at home tonight needs checking too."],
          ],
        },
      ],
      concept: "Confidentiality limits with minors",
      point: "With a young person at risk, parents must be told enough to keep them safe. Be honest, plan the telling with the young person, and check the home is safe.",
      errors: ["Keeping risk secret to protect trust.", "Telling parents without the young person.", "Delaying the decision."],
      debrief: "Arjun's fear of his father is real, and it is also part of the risk picture. Confidentiality with a minor has limits when there is risk, so his father must be told. The skill is how: honestly, with Arjun involved in deciding the words, and with the clinician there to manage the father's reaction. Ask about safety at home and whether anger could turn into harm. A same-week psychiatric review and a safety plan with means removal follow.",
    },
  ),

  fresh(
    "wy-x007",
    { area: "liaison", topic: "Admitting a minor under the Mental Healthcare Act", noteId: "child", moduleId: "ethics-law", difficulty: 5, exams: "UMDS", objective: "Know the lawful route for admitting a minor", who: "Riya, 15, with severe anorexia" },
    {
      setting: "You are a psychology trainee in a child and adolescent unit at a medical college hospital in Delhi.",
      present: "Riya, 15, her mother and father, the consultant psychiatrist, and the paediatrician.",
      history: "Riya has anorexia nervosa. Over four months she has lost a lot of weight and now eats almost nothing. Her pulse is slow and the paediatrician says her heart is under strain.",
      collateral: "Her mother says, “She will die at home. Please keep her.” Riya says she will not stay and that she is 'fine'.",
      observed: "She is very thin, cold to touch, and dizzy on standing. She argues clearly but says she is 'too fat'.",
      culture: "Her parents are unsure whether a hospital can keep a child who refuses.",
      beats: [
        {
          says: "Her father asks, “Can you keep her if she says no?”",
          hints: [
            "Think about how the Mental Healthcare Act treats the admission of minors.",
            "A minor is admitted through an application by the nominated representative, usually the parent, under section 87, after two clinicians assess her independently, with the Board informed.",
            "The best choice explains the lawful route, and that Riya's views are still heard.",
          ],
          choices: [
            ["b", "Explain that a minor is admitted through her nominated representative, under section 87, after assessment", "The team follows the process, informs the Board, and she is admitted safely.", "Admission of a minor is lawful through the nominated representative, after assessment, with the Board informed. Her views are still recorded."],
            ["h", "Say that because she is a minor, the hospital can keep her for as long as the parents like", "She is kept without any review.", "Minors have safeguards too: assessment, review, and the Board informed."],
            ["p", "Say that because she refuses, there is nothing the hospital can do but send her home", "She collapses at home a week later.", "The Act does provide a route to admit a minor who needs it, through the nominated representative."],
            ["p", "Suggest that the family tells her it is only a short check-up so that she stays willingly", "She feels tricked and refuses all food.", "Deceiving her damages trust and the treatment."],
            ["a", "Say that the consultant will explain the legal steps, and meanwhile ask Riya what she fears about staying", "Riya talks about fear of weight gain; the consultant explains section 87.", "Hearing her fears is good care, and the consultant leads on law, but the parents' question can be answered plainly."],
          ],
        },
      ],
      concept: "Admission of minors under the MHCA 2017",
      point: "A minor is admitted through an application by the nominated representative (section 87), after two clinicians assess the child independently, with the Mental Health Review Board informed. The child's views are still heard and recorded.",
      errors: ["Thinking parents can keep a child with no safeguards.", "Thinking a minor's refusal ends the matter.", "Using deception to admit."],
      debrief: "Severe anorexia with a slow pulse and dizziness is a medical emergency as much as a psychiatric one. The law gives a clear route: the nominated representative, usually a parent, applies for admission under section 87, two clinicians assess her independently, and the Board is informed. Riya's refusal is part of her illness, but her voice still matters, so her fears are heard and she is told honestly what will happen. Refeeding must be medically supervised.",
    },
  ),

  fresh(
    "wy-x008",
    { area: "liaison", topic: "Workplace counselling and the manager", noteId: "depression", moduleId: "ethics-law", difficulty: 3, exams: "UMS", objective: "Keep confidentiality in workplace counselling", who: "Ritu, 31, through an employee counselling service" },
    {
      setting: "You are a counselling psychologist working for an employee counselling service that serves an IT company in Pune.",
      present: "Ritu's manager, Mr Sharma, on a video call he set up with you. Ritu is not on the call.",
      history: "Ritu, 31, has had four sessions with you for low mood after a miscarriage. She signed the service's standard form, which allows only attendance numbers to be shared with the company, not content.",
      collateral: "Mr Sharma says her work has dropped and that HR is considering a performance plan. He wants to know 'what is going on with her'.",
      observed: "He is polite but pressing, and says it would 'help her' if he knew.",
      culture: "In many offices, managers expect to be told about their team members' problems.",
      beats: [
        {
          says: "“Just tell me if it's something serious. I want to support her.”",
          hints: [
            "Think about what Ritu has agreed to share, and with whom.",
            "Her consent covers only attendance numbers. Anything else needs her specific consent.",
            "The best choice keeps to what she agreed and offers a way for her to share if she wants.",
          ],
          choices: [
            ["b", "Say you cannot share beyond what she agreed, and suggest he asks her what support she wants", "He speaks to her kindly, and she chooses to ask for flexible hours.", "Her consent sets the limit. Pointing him to her gives her control over what he learns."],
            ["h", "Tell him it is about a miscarriage, so that he understands why her work has dropped", "She hears it from a colleague and stops coming.", "This breaches her confidentiality and her trust in the service."],
            ["p", "Say only that it is 'nothing serious' so that he does not put her on a performance plan", "He relaxes, but you have shared content, and it may not be true.", "Even a reassuring hint is a disclosure without consent."],
            ["p", "Agree to send him a short written update after her next session", "She has not consented, and finds out.", "Promising updates without her consent breaches the agreement."],
            ["a", "Decline to share, and tell him you will ask Ritu whether she wants a letter about adjustments", "Ritu agrees to a short letter that mentions no diagnosis.", "Good, as long as the letter is her choice and says only what she agrees to."],
          ],
        },
      ],
      concept: "Confidentiality in employee counselling",
      point: "In workplace counselling, the employer gets only what the employee has agreed to share. Point managers back to the employee, and offer limited letters only with consent.",
      errors: ["Sharing the reason to 'help'.", "Giving reassuring hints.", "Promising updates without consent."],
      debrief: "Workplace services depend on trust: if employees think their manager will hear about their sessions, they stop coming. Ritu agreed only to attendance numbers. The kind and lawful answer is to decline, point the manager back to her, and offer, with her consent, a short letter about adjustments without any diagnosis. Her grief after a miscarriage is private, and only she decides who learns of it.",
    },
  ),

  fresh(
    "wy-x009",
    { area: "liaison", topic: "Exam support for a college student with dyslexia and ADHD", noteId: "child", moduleId: "ethics-law", difficulty: 3, exams: "UMS", objective: "Advocate for reasonable accommodation in college", who: "Kabir, 20, a BSc student" },
    {
      setting: "You are a psychology trainee in a college counselling centre in Chennai.",
      present: "Kabir, 20, in your room, and later, Professor Iyer, the exam in-charge, in the staff room.",
      history: "Kabir was diagnosed with ADHD at 12. This year the psychiatrist confirmed it, started treatment, and also found dyslexia, a specific learning disability, for which he now has a disability certificate. His papers are complete. He failed two exams last term despite knowing the material.",
      collateral: "Professor Iyer says, “Everyone wants extra time now. ADHD is just an excuse for not studying.”",
      observed: "Kabir is bright and organised in the room with a planner. He is embarrassed and says he 'does not want special treatment'.",
      culture: "Hidden disabilities are often doubted, and students fear being labelled.",
      beats: [
        {
          says: "Professor Iyer says, “If I give him extra time, I'll have to give it to everyone.”",
          hints: [
            "Think about the student's rights and what the law asks of colleges.",
            "The Rights of Persons with Disabilities Act requires reasonable accommodation, such as extra time, for a certified disability.",
            "The best choice explains the right calmly, with the documents, and proposes specific adjustments.",
          ],
          choices: [
            ["b", "Explain calmly that his certified disability gives him a right to adjustments, and propose some", "Extra time and a quiet room are agreed for the next exams.", "The law asks colleges for reasonable accommodation. A calm, specific proposal with documents usually works."],
            ["h", "Agree that ADHD is often over-diagnosed and that he should try harder without help", "Kabir fails again and thinks of dropping out.", "This denies a legal right and harms the student."],
            ["p", "Tell the professor that he is breaking the law and that you will complain to the principal", "He becomes defensive, and the process stalls.", "The right is real, but threats before explanation stall it."],
            ["p", "Tell Kabir to manage it himself by studying harder and using his planner more", "He feels dismissed and stops coming.", "His difficulty is not effort. He needs the adjustments the law allows."],
            ["a", "Help Kabir write a request to the exam cell himself, with his certificate and the psychiatrist's letter", "His request is accepted after a week.", "Supporting his self-advocacy is good; the professor's doubts may still need a calm word."],
          ],
        },
      ],
      concept: "Reasonable accommodation under the RPwD Act",
      point: "Students with a certified disability, such as a specific learning disability, have a right to reasonable accommodation such as extra time or a quiet room. Advocate calmly, with documents, and help students speak for themselves.",
      errors: ["Treating adjustments as favours.", "Doubting a certified diagnosis.", "Threatening before explaining."],
      debrief: "Fairness does not mean everyone gets the same; it means everyone gets what they need to show what they know. Kabir's specific learning disability is certified, so adjustments are his right under the RPwD Act, not a favour. ADHD on its own is not one of the disabilities the Act lists, which is why the dyslexia certificate matters here. A calm explanation, specific proposals and the right documents usually move things. Helping Kabir speak for himself builds a skill he will need after college too.",
    },
  ),

  fresh(
    "wy-x010",
    { area: "risk", topic: "Suspected abuse of an older woman", noteId: "dementia", moduleId: "lifespan", difficulty: 4, exams: "UMS", objective: "Respond to suspected elder abuse with respect for capacity", who: "Mrs Kamala, 78, a widow" },
    {
      setting: "You are a psychology trainee in a geriatric OPD in Chennai.",
      present: "Mrs Kamala, 78, a retired teacher, and her son, 50, who answers most questions.",
      history: "She came for 'memory problems' and poor sleep. Her memory tests show only mild slowing. Her husband died two years ago. Her son moved in after losing his job and manages her pension.",
      collateral: "A neighbour who sometimes brings her to the clinic told the nurse she has 'no money even for medicines' and that there is shouting at night.",
      observed: "She is thin, has bruises on both forearms at different stages of healing, and looks at her son before speaking. When he steps out, she cries.",
      culture: "Older parents often feel they cannot complain about a son, and family matters are kept private.",
      beats: [
        {
          says: "When her son steps out, she whispers, “Please don't say anything to him. Where would I go?”",
          hints: [
            "Think about her safety, her choice and her capacity together.",
            "Bruises at different stages, loss of her money and fear suggest abuse. She seems to have capacity, so her wishes count, but her safety must be planned.",
            "The best choice sees her alone, checks safety and capacity, and offers help on her terms.",
          ],
          choices: [
            ["b", "See her alone, ask about harm and money, check safety and capacity, offer help she wants, and tell your supervisor", "She tells you about the beatings and agrees to speak to the elder helpline, 14567.", "Seeing her alone lets her speak. Her capacity means her choices count, while you plan safety and supports with her."],
            ["h", "Confront her son about the bruises and the pension as soon as he comes back into the room", "He takes her home angry, and she misses the next visit.", "Confronting a possible abuser can put her at greater risk."],
            ["p", "Accept her wish and say nothing, since she has asked you not to and is an adult", "The abuse continues and she loses more weight.", "Respecting her wishes does not mean doing nothing; you can still plan safety with her."],
            ["p", "Write 'mild cognitive decline, bruises from falls' in the notes, and plan a routine memory review in about three months", "The pattern is lost in the notes.", "Writing an easy explanation hides abuse and under-calls the risk."],
            ["p", "Tell your supervisor today, and plan with them a second visit where she can be seen alone again", "Your supervisor sees her alone the next week, but she goes home tonight with no safety plan.", "Involving your supervisor is right, but ask her about her safety and plan with her today, while she is alone with you."],
          ],
        },
      ],
      concept: "Elder abuse and capacity",
      point: "Look for abuse in older people: unexplained bruises, loss of money, fear of a carer. See them alone, assess safety and capacity, and offer help on their terms, using elder helplines and legal protection.",
      errors: ["Confronting the possible abuser.", "Doing nothing because she asked.", "Explaining away bruises."],
      debrief: "Her 'memory problems' may be the visible part of a hidden problem: fear, poor food, no money for medicine and bruises of different ages. Elder abuse is common and rarely reported. Because she has capacity, she decides what happens, but you can still give her options: the elder helpline 14567, the senior citizens' maintenance law, protection under the domestic violence law through a protection officer, a trusted neighbour, and a safe way to reach you. If she were in immediate danger, or lacked capacity, more urgent steps would follow with your supervisor.",
    },
  ),
];
