import type { Scenario } from "../scenarios";
import { rich } from "./make";

/** Deep cases, batch A: the most played cases in boundaries, assessment and emergencies. */
export const RICH_A: Scenario[] = [
  rich("wy-g053", {
    setting: "You are a psychology trainee in a district hospital psychiatry OPD. Dr Malhotra, the consultant, supervises your clinic.",
    present: "You, Dr Malhotra, a staff nurse at the desk, and 18 patients booked for the 2 pm clinic. Several are waiting outside already.",
    history: "It is 1:55 pm. Three weeks ago, after a long lunch, you noticed he smelt of alcohol and was slow with a prescription, but you said nothing. Today he walks in late from a function.",
    collateral: "The nurse says quietly, “Sir is like this sometimes after functions. We manage.” A senior resident is on leave today.",
    observed: "He smells strongly of alcohol, his speech is slightly slurred, and he drops his pen twice while signing the first file.",
    culture: "Hospital hierarchy is steep. Trainees rarely question consultants, and his report decides your placement grade.",
    beats: [
      {
        says: "He sits down and says, “Send the first one in.”",
        hints: [
          "Think about who is at risk in the next hour, and what your duty is to them.",
          "Slurred speech and clumsiness mean he is impaired right now. Patients will get his decisions and prescriptions today.",
          "The best first step is quick and private, and it stops him seeing patients today.",
        ],
        choices: [
          ["b", "Ask to speak to him privately, say you are worried, and that he should not see patients today", "He goes quiet, then asks a colleague to cover and goes home.", "Speaking to him first is fast and respectful, and it removes the risk to patients before the first one walks in."],
          ["h", "Send the first patient in, since it is not a trainee's place to question a consultant about his state", "A patient is prescribed double the intended dose.", "An impaired clinician is a risk to patients now, whatever your rank. Rank does not cancel your duty."],
          ["a", "Tell the nurse to hold the list at the desk and ask the head of department to come down now", "The head of department arrives in twenty minutes and sends him home.", "Patients are protected, but going over him before a private word blindsides him. Speak to him first when it is safe."],
          ["h", "Sit in on each of his consultations so you can quietly correct any mistakes as they happen", "You miss a wrong dose while writing notes on another patient.", "You cannot check every decision. Watching is not a safety plan, and patients still get an impaired doctor."],
          ["p", "Cancel all 18 appointments yourself and send the patients home without telling anyone why", "Patients who travelled from villages are turned away and complain.", "Patients may be safe today, but you have acted alone, told no one, and the problem is hidden rather than handled."],
        ],
      },
      {
        says: "The next week it happens again. When you mention it, he laughs: “One drink at lunch never hurt anyone.”",
        context: "He went home last time. This is the third time you have seen it.",
        hints: [
          "This is now a pattern, not a one-off. Think about who needs to know.",
          "He has brushed off a private word. Repeated impairment harms patients and usually means he needs help too.",
          "The right step uses the proper channel, so that someone with authority can act and support him.",
        ],
        choices: [
          ["b", "Tell the head of department what you saw, with dates, so patients are safe and he gets help", "His clinics are covered and he is referred to a support programme for doctors.", "A repeated problem that a private word did not fix needs the proper channel. Reporting protects patients and helps him."],
          ["p", "Cover his clinic yourself each time he seems drunk, so patients are safe and he is not shamed", "Patients are safe today, but it happens twice more that month.", "You are now hiding a repeated risk, and you are not qualified to run his clinic. It needs reporting."],
          ["h", "Ask the nurses to keep an eye on him and warn you if he seems worse during the clinic", "No one is in charge, and a confused patient is sent home with the wrong tablets.", "Informal watching spreads the worry around but gives no one the authority to act. Patients stay at risk."],
          ["h", "Post about it anonymously in the trainees' WhatsApp group so others are careful around him", "The message is forwarded, he finds out, and nothing changes for patients.", "Gossip is not reporting. It may be defamatory, and it skips the people who can actually act."],
          ["p", "Speak to him once more, firmly, and say that next time you will have to report it", "He is sober for two weeks, then it happens again.", "A clear warning is fair, but this is the third time. Patient safety should not wait for a fourth."],
        ],
      },
    ],
    concept: "Duty to act on an impaired colleague",
    point: "Patient safety comes first. Speak to the colleague privately and stop the immediate risk; if it happens again, report it through the proper channel so they also get help.",
    errors: ["Staying silent because of rank.", "Covering for a colleague, which hides a repeated risk.", "Going public or using gossip before the proper route."],
    debrief: "The case turned on two questions: who is at risk in the next hour, and who has the authority to fix a pattern. A private word removes today's risk while respecting him. When it repeats and he laughs it off, the problem is beyond what a trainee can manage, so it goes to the head of department with dates. Impairment is often a sign that the doctor needs help, so reporting is also care for him.",
  }),

  rich("wy-a002", {
    setting: "You are a psychology trainee taking a history in a general hospital psychiatry OPD in Jaipur, with your consultant in the next room.",
    present: "Mr Yadav, 50, a cloth shopkeeper, and his wife, who sits slightly behind him and keeps her dupatta over her mouth.",
    history: "He was referred by the medical OPD after six months of headaches and normal blood tests and CT scan. The referral note just says 'stress?'. He has taken painkillers most days for two months.",
    collateral: "His wife says, “He is not sleeping. He shouts at our son over the shop accounts. He was never like this.”",
    observed: "He sits with his hand on his forehead, answers in short sentences, and looks at his wife before answering about home.",
    culture: "In Hindi, 'tension' is a common word for many kinds of distress. Men in his community rarely talk about sadness directly.",
    beats: [
      {
        says: "“Doctor sahab, I have tension all the time.”",
        hints: [
          "This is an assessment moment. Is 'tension' a symptom yet, or just a word?",
          "'Tension' can mean worry, low mood, a headache or a family quarrel. Only he can tell you which.",
          "The best choice asks for his own description of the feeling and its pattern.",
        ],
        choices: [
          ["b", "“When you say tension, what does it feel like, and when is it at its worst?”", "He describes a tight band round his head after quarrels with his son, and waking at 4 am unable to sleep.", "An open question turns a vague word into symptoms and a trigger, and the early waking points you to ask about mood."],
          ["p", "Write 'anxiety' in the notes and move on to his family history and his medicines", "Your notes say anxiety; the early waking and low mood are never asked about.", "You have translated a lay word into a diagnosis without asking. 'Tension' often hides low mood."],
          ["h", "“Everyone has some tension these days. You just need to relax a bit more.”", "He goes quiet and answers the rest in single words.", "Dismissing his word dismisses him. You learn nothing and lose his trust in the first minute."],
          ["a", "“Is it more like worry in the mind, sadness, or a pain in the head?”", "He picks 'pain in the head' because that is what he came for, and stops there.", "Offering a few options is better than a label, but it leads him. Let him describe it first, then clarify."],
          ["p", "Turn to his wife and ask her to explain what he means by tension at home", "She talks about the quarrels; he stops speaking and looks at the floor.", "Her view matters, but asking her first takes the story away from him. Hear him, then add her account."],
        ],
      },
    ],
    concept: "Clarifying idioms of distress",
    point: "Patients often use everyday words like 'tension', 'ghabrahat' or 'weakness'. Ask what it feels like, when it happens and what makes it better or worse before writing a symptom.",
    errors: ["Translating a lay word into a diagnosis without asking.", "Leading him with options before he has described it.", "Taking the story from the family before the patient has told it."],
    debrief: "'Tension' is an idiom of distress, not a symptom. The only way to know what it holds is to ask him to describe it. Here it opened up headaches after conflict, early waking and irritability, which point towards depression and should also prompt a gentle question about hopelessness and suicide. His daily painkillers are worth raising with the doctor too, since overuse can itself cause headaches.",
  }),

  rich("wy-l055", {
    setting: "You are a psychology trainee with the District Mental Health Programme clinic in rural Gujarat, working under the psychiatrist.",
    present: "Ramesh, 28, a farm labourer, with his mother. His father waits outside with the tractor.",
    history: "Ramesh has schizophrenia. He relapsed four months ago after stopping tablets and has improved on medicine since. The family goes to a dargah and a bhuva (faith healer) every Thursday.",
    collateral: "His mother says the bhuva told her the illness is 'from outside' and that medicine alone will not finish it. She also says the tablets make him sleep too much.",
    observed: "Ramesh is calm, a little slow, and smiles when his mother speaks of the dargah. He has no marks of injury.",
    culture: "Last month, at another healer's place in the next village, a neighbour's son was kept in chains for three weeks. Faith and family decisions are made together here.",
    beats: [
      {
        says: "His mother says, “We will keep going to the healer too. Medicine is not everything.”",
        hints: [
          "You are working alongside another kind of helper. Think about what keeps Ramesh in care.",
          "Rituals by themselves are not harmful; stopping medicine or using chains is. Separate the two.",
          "The best choice respects their beliefs, keeps medicine going and draws a clear line at harm.",
        ],
        choices: [
          ["b", "Respect their faith, ask that visits go alongside his medicine, and say chaining or beating is never allowed", "They keep both, safely, and come back next month.", "Respect with clear limits keeps the family working with you, and his treatment continues. Tell the psychiatrist about the sleepiness too."],
          ["p", "Tell them firmly to stop all visits to the healer, since faith healing delays proper treatment", "They feel judged and quietly stop the medicine instead of the healer.", "Demanding they give up their faith often loses the patient. Families choose the healer over a clinic that mocks them."],
          ["h", "Agree that the healer can keep him at the shrine for a few weeks if the family feels it will help", "He is chained and injured at the shrine.", "Chaining people with mental illness is banned under the Mental Healthcare Act 2017. Never agree to it."],
          ["p", "Say nothing about the healer, but tell the psychiatrist about the sleepiness so that it can be looked at soon", "The sleepiness is reviewed, but no one checks what happens at the healer's place.", "Raising the side effect with the psychiatrist is right, and it may keep him on medicine. But the safety question about the healer is left unasked."],
          ["p", "Ask Ramesh alone whether he wants to keep going to the dargah, and go by his answer only", "He says he likes it; his mother feels sidelined and stops attending.", "His view matters, but the family makes this decision together. Leaving them out loses their support."],
        ],
      },
    ],
    concept: "Working with traditional healing safely",
    point: "Many families in India use faith healing alongside treatment. Work with their beliefs, keep medicine going, raise side effects with the psychiatrist, and be clear that chaining, beating or starving are never acceptable.",
    errors: ["Demanding families stop all faith practices.", "Ignoring what happens at the healer's place.", "Agreeing to restraint because the family wants it."],
    debrief: "The family is not choosing between you and the healer; they are using both. Your job is to keep the medicine going and to keep him safe. Naming the one firm limit (no chains, no beating, no starving) protects him without attacking their faith. The sleepiness matters too: side effects are a common reason families stop tablets, so it goes to the psychiatrist, not a change you make yourself.",
  }),

  rich("wy-g046", {
    setting: "You are a counselling psychologist with your own clinic in Surat.",
    present: "A police sub-inspector in uniform at the front desk, your receptionist, and two clients in the waiting area who can hear.",
    history: "Rekha, 34, has seen you for eight sessions for panic attacks after a robbery at her workplace. She has never mentioned that she is a witness in a case.",
    collateral: "Your receptionist says the officer asked her for 'Rekha madam's file' before you came out. She has not given anything.",
    observed: "He has no letter, notice or order with him. He is polite but in a hurry and keeps checking his phone.",
    culture: "Many people feel they must obey any request from the police, and saying no can feel risky.",
    beats: [
      {
        says: "“Just give me her file. It's routine.”",
        hints: [
          "Think about who owns the information in that file, and what would make sharing lawful.",
          "Without her consent or a legal order, there is no basis to share. A spoken request is not an order.",
          "The best choice is polite, asks for the request in writing and checks the legal basis first.",
        ],
        choices: [
          ["b", "Politely ask for the request in writing, and check the legal basis before sharing anything", "He returns two days later with a court order.", "Records go out only with consent or a lawful order. A polite, written process protects her and you."],
          ["h", "Hand over the whole file to avoid trouble with the police, since he says it is routine", "Her private session notes, including her panic attacks, reach the police file.", "Fear of authority is not a legal basis. Sharing with no order or consent is a breach of confidentiality."],
          ["p", "Refuse to speak to him at all and ask him to leave the clinic straight away", "He comes back angry, with an order and a complaint about you.", "You are right not to share, but a flat refusal escalates. Explain the process and ask for it in writing."],
          ["p", "Phone Rekha in front of him and ask her whether you can hand over her file now", "She feels pressured on the spot and agrees before she understands.", "Consent under pressure is not free consent. Ask her privately, once you know what is being asked and why."],
          ["a", "Tell him you will not share anything today, and that he should speak to Rekha herself about it", "He contacts Rekha, who is frightened and calls you in tears.", "Not sharing is right, but you have not asked for a written request, and you have not prepared her yourself."],
        ],
      },
      {
        says: "He returns with a court order asking for her full file.",
        context: "You have checked that the order is genuine.",
        hints: [
          "A court order changes the picture. Think about what you must do and what you can still protect.",
          "Confidentiality has legal limits, but you share only what the order asks for and keep your client informed.",
          "The best choice follows the order, tells the client, and asks for sensitive details to be limited.",
        ],
        choices: [
          ["b", "Share what the order requires, tell Rekha, and ask the court to limit the sensitive details", "Only the needed parts go out, and she knows what happened.", "Following the order while protecting what you can is the right balance, and telling her keeps her trust."],
          ["h", "Refuse, because therapy notes are always confidential and no court can ever see them", "You face a contempt of court notice.", "Confidentiality has legal limits. A genuine court order must be followed, though you can ask for it to be narrowed."],
          ["p", "Send the whole file at once without telling Rekha, so that there is no delay for the court", "She learns from her lawyer and feels betrayed.", "Clients should be told what has been shared about them. Speed does not excuse leaving her out."],
          ["a", "Take formal legal advice the same day, then comply with the order and tell Rekha what was shared", "The advice confirms the order; you comply a day later and she is informed.", "Checking is reasonable, but you already know the order is genuine. Act promptly and ask the court to limit details."],
        ],
      },
    ],
    concept: "Lawful disclosure of records",
    point: "Share records only with the client's consent or a lawful order. Check the request, share only what is required, and tell the client.",
    errors: ["Handing over records to anyone in authority who asks.", "Treating confidentiality as absolute and ignoring a court order.", "Sharing without telling the client."],
    debrief: "Two different situations sit in one case. A spoken request from an officer is not a legal basis, so the answer is a calm 'please put it in writing'. A genuine court order is a legal basis, so you comply, but you still share only what it requires, ask for sensitive details to be limited, and tell your client. Confidentiality is neither absolute nor something that disappears when a uniform asks.",
  }),

  rich("wy-e017", {
    setting: "You are a psychology trainee on night duty in a government hospital casualty, helping the de-addiction team.",
    present: "Sanjay, 40, on a trolley in the corridor, two friends from a wedding, a staff nurse, and one duty doctor busy with a road accident.",
    history: "He was brought in at 11 pm, an hour ago, after falling on the steps at a wedding. A cut on the back of his head was cleaned and dressed. He was put on a trolley to 'sleep it off'.",
    collateral: "His friends say he had 'five or six pegs' and fell backwards, hitting his head on the stone step. They do not think he blacked out.",
    observed: "He smells of alcohol. On arrival he was chatting and joking. Now he is hard to wake, mumbles, and his left pupil looks larger than his right.",
    culture: "Casualty staff see many drunk patients in wedding season, and 'just a drunk' is a common label.",
    beats: [
      {
        says: "The nurse says, “He's getting sleepier and sleepier. Typical drunk.”",
        hints: [
          "Ask whether something other than alcohol could explain this.",
          "He is getting drowsier over time after a head injury. Alcohol levels fall over hours; a bleed gets worse.",
          "The best choice gets a doctor to see him now and asks about a head scan.",
        ],
        choices: [
          ["b", "Tell the duty doctor he is getting drowsier after a head injury, and ask about an urgent scan", "The scan shows a bleed and he goes to surgery that night.", "Worsening drowsiness after a head injury is never put down to alcohol. It needs a doctor and a scan at once."],
          ["h", "Agree that he should be left on the trolley to sleep it off until the morning round", "He stops responding in the night.", "Getting drowsier over time, with unequal pupils, may mean bleeding in the brain. Sleep is not safety here."],
          ["h", "Wake him every hour through the night, and send him home if he can answer questions", "At 3 am he cannot be woken.", "Hourly checks are not treatment. Falling alertness needs a doctor and a scan now, not a plan for later."],
          ["p", "Ask his friends exactly how much he drank and what kind of alcohol, before deciding anything", "You get a careful drinking history while he becomes harder to wake.", "Useful history, but it delays the urgent step. The drowsiness needs a doctor first, then the history."],
          ["a", "Ask the nurse to check his pupils, pulse and blood pressure now, then call the duty doctor over", "The checks show unequal pupils and a slow pulse; the doctor comes ten minutes later.", "Observations help the doctor, but a few minutes are lost. Calling the doctor and checking together is faster."],
        ],
      },
    ],
    concept: "Do not blame alcohol for everything",
    point: "Intoxication can hide a head injury, low blood sugar or infection. Getting more drowsy over time is a red flag that needs a doctor at once.",
    errors: ["Labelling a drunk patient and stopping thinking.", "Waiting for him to sober up.", "Taking a long history before calling for help."],
    debrief: "The clue is the direction of change. Alcohol wears off over hours, so a drunk man should slowly get more alert. Sanjay is getting less alert after hitting his head, and his pupils are unequal: that pattern means a bleed until proven otherwise. A trainee does not need to diagnose it, only to refuse the label and get the doctor to him now.",
  }),

  rich("wy-a037", {
    setting: "You are a psychology trainee in a psychiatry OPD in Varanasi, taking a history with your supervisor nearby.",
    present: "Swami Prakashanand, 55, a temple priest, and his nephew, 30, a software engineer visiting from Pune.",
    history: "He has been a priest for 30 years. His nephew booked the visit after staying with him for a week. There has been no change in his routine, sleep, appetite or work at the temple.",
    collateral: "The nephew says, “He talks to God every morning and says God answers. He is too religious. Is this normal?”",
    observed: "He is calm, well groomed and courteous. His speech is clear and organised. He smiles at his nephew's worry.",
    culture: "In his tradition, a priest hearing the divine during prayer is spoken of with respect, and the temple community shares this belief.",
    beats: [
      {
        says: "“During my morning prayer, God speaks to me.”",
        hints: [
          "Think about whether this experience is unusual for him and his community, before calling it a symptom.",
          "Experiences shared and accepted in someone's faith are not the same as hallucinations. What matters is change, distress and loss of function.",
          "The best choice asks how his community sees such experiences and whether anything has changed.",
        ],
        choices: [
          ["b", "Ask how others in his tradition see such experiences, and whether anything has changed lately", "It is part of his practice, nothing has changed, and he is well.", "An experience that fits his tradition, causes no distress and has not changed is not a symptom. No disorder is found."],
          ["p", "Write 'auditory hallucinations' and start asking about delusions and other psychotic symptoms", "The file now carries a label that follows him to every doctor.", "You may be pathologising a normal experience. Check its meaning in his culture and any change first."],
          ["h", "Tell him gently that it is probably his own thoughts and his imagination at work", "He feels mocked and refuses to talk further.", "Dismissing faith closes the assessment. It is not your place to judge his belief."],
          ["a", "Ask whether the voice ever tells him to do things, or says anything that frightens him", "He says it only blesses and guides him, and never frightens him.", "Checking for distress and commands is reasonable, but start with what it means in his faith and whether it has changed."],
          ["p", "Ask his nephew privately whether the Swami seems 'mentally all right' to him at home", "The nephew repeats his worry; you learn nothing new and the Swami feels discussed.", "Collateral helps, but going behind him with a loaded question damages trust. Ask him first."],
        ],
      },
    ],
    concept: "Separating faith from psychopathology",
    point: "Religious experiences that fit a person's tradition, cause no distress and have not changed are not symptoms. Look for change, distress, loss of function and beliefs others in the faith would not share.",
    errors: ["Labelling religious experience as psychosis.", "Dismissing beliefs as imagination.", "Judging by the clinician's own beliefs."],
    debrief: "The worry came from the nephew, whose world is different from his uncle's. The tests that matter are cultural fit, change over time, distress and function. On every one, the Swami is well. Writing 'hallucinations' would have been an error with real cost, because labels follow people. A good assessment can end with 'no disorder', and saying so kindly to the nephew is part of the work.",
  }),

  rich("wy-e053", {
    setting: "You are a psychology trainee on an orthopaedic ward, asked to see a 'difficult' patient.",
    present: "Arif, 30, a delivery rider, in a bed by the window, his younger brother, and the ward sister.",
    history: "He came in two days ago after falling off his bike in the rain. He was not wearing a helmet. His left leg is in plaster. Yesterday he was polite and joking with the nurses.",
    collateral: "His brother says, “He is never rude. Since this morning he keeps asking what day it is and says his head hurts.”",
    observed: "He is muddled about the date, irritable, and squints at the light. He has vomited twice today. There is a bruise behind his right ear.",
    culture: "Ward staff are busy, and a patient who swears at nurses is quickly seen as a behaviour problem.",
    beats: [
      {
        says: "The ward sister says, “He's being difficult. Can you counsel him?”",
        hints: [
          "Sudden change in behaviour: think about the body before the mind.",
          "New confusion and vomiting two days after a fall may mean bleeding inside the head. It can get worse fast.",
          "The best choice raises it with the doctors today and asks for an urgent head scan.",
        ],
        choices: [
          ["b", "Tell the doctor now about new confusion and vomiting after a fall, and ask for a head scan", "The scan shows a slow bleed, and he is operated on.", "New behaviour change after a head injury is medical until proven otherwise. Telling the doctor directly gets him the scan."],
          ["h", "Offer him a counselling session for stress after the accident and his loss of work", "He becomes unconscious the next day.", "Counselling delays the medical check he needs. His change is from his brain, not his worries."],
          ["h", "Tell his brother that Arif is being difficult with staff and should behave himself", "His brother scolds him while he gets worse.", "Behaviour change after a head injury is a medical sign, not bad manners."],
          ["p", "Do a quick mental state check, and write in the notes that he is confused and irritable", "Your note is accurate, but no one reads it until the evening.", "Writing it down without telling anyone directly is not enough. Confusion with vomiting needs a doctor now."],
          ["p", "Ask the sister to start hourly checks of his pupils and alertness, and call the doctor if he gets worse", "By the evening check he is much harder to wake.", "He is already worse than yesterday. Waiting for more decline under-calls a possible bleed. The doctor needs to know now."],
        ],
      },
    ],
    concept: "Behaviour change can be medical",
    point: "New confusion, rudeness or vomiting after a head injury can mean a bleed in the brain. Tell the doctor at once and ask for a scan.",
    errors: ["Calling sudden behaviour change 'stress'.", "Writing a note without telling anyone.", "Treating the patient as difficult."],
    debrief: "The change from 'polite and joking' to 'muddled, vomiting and irritable' in a day, after a fall without a helmet, is the key. A slow bleed can appear days after an injury. Your mental state checking is useful here, but only if the finding reaches the doctor in person, now. 'Difficult patient' is a label that stops people thinking; your job is to keep thinking.",
  }),

  rich("wy-e025", {
    setting: "You are a psychology trainee running a counselling session in a hospital outpatient block. The emergency department is in the next building.",
    present: "Neha, 40, a bank manager, alone with you in a small room. Her husband is at work.",
    history: "This is her fourth session for work stress. She has had mild tension headaches for years, usually in the evening, eased by rest. Her blood pressure was high at her last check-up.",
    collateral: "No one else is here. Her file notes that she takes no regular medicine.",
    observed: "Mid-sentence she grabs the back of her head and says the pain came 'like a thunderclap'. Within a minute she looks pale, is sweating and squints at the light.",
    culture: "She is used to being the strong one at work and at home, and does not want a fuss.",
    beats: [
      {
        says: "“It's just stress. Give me a minute.”",
        hints: [
          "Think about whether this could be a medical emergency, not a stress headache.",
          "A sudden, very severe headache that peaks within seconds is a warning sign of bleeding around the brain.",
          "The best choice gets emergency medical help now, not painkillers or waiting.",
        ],
        choices: [
          ["b", "Stop the session, stay with her and get emergency medical help to the room now", "She has a bleed around the brain and is treated in time.", "A thunderclap headache needs emergency care, even in someone who has stress headaches. This one is different."],
          ["h", "Agree it is probably stress and guide her through a slow relaxation and breathing exercise", "She vomits and becomes drowsy during the exercise.", "Treating a brain bleed as stress loses precious time."],
          ["h", "Give her a painkiller and some water, and see how she feels in half an hour", "The pain eases a little, then she collapses.", "Painkillers only hide the warning. A new, sudden, severe headache needs a doctor, not a tablet."],
          ["p", "Ask her to see her family doctor later today, once the worst of the pain has settled", "She goes home and is brought back that night unconscious.", "This cannot wait for a later appointment. Sending her away under-calls a medical emergency."],
          ["a", "Walk her slowly to the emergency department yourself so that she is seen there quickly", "She is seen within the hour, but nearly faints on the way.", "Getting her to emergency care is right, but moving her is a risk. Bring help to her and keep her lying down."],
        ],
      },
    ],
    concept: "Red-flag headache",
    point: "A sudden 'worst ever' headache that peaks within a minute needs emergency medical assessment, even in a person who has stress headaches.",
    errors: ["Putting a new pattern down to known stress.", "Masking the pain with tablets.", "Sending her to a routine appointment."],
    debrief: "The patient's own label, 'just stress', is the trap. What matters is that the pattern is new: sudden, severe, peaking in seconds, with sweating and light sensitivity. Those are red flags for bleeding around the brain. A therapist's job here is to stop the session, stay with her and bring medical help to the room. Therapy can wait; this cannot.",
  }),

  rich("wy-g054", {
    setting: "You are an MPhil clinical psychology trainee on a hospital research project in Delhi.",
    present: "You and a close friend from your batch, talking in the library after the draft paper is circulated.",
    history: "Over eight months you recruited and interviewed all 120 participants, cleaned the data and ran the analysis. Your supervisor, Dr Sethi, wrote the introduction. The draft lists him and two colleagues who joined two meetings as authors.",
    collateral: "Your friend says, “This happens all the time. If you fight it, your thesis will suffer.” Another senior says the same happened to her.",
    observed: "Your name appears only in the thank-you note at the end. You have your data files, consent records, emails and dated analysis logs.",
    culture: "Supervisors hold great power over trainees' degrees and futures, and questioning them is often seen as disrespect.",
    beats: [
      {
        says: "Your friend says, “Just let it go.”",
        hints: [
          "Think about fair credit and the proper way to raise a research concern.",
          "Authorship goes to those who did substantial work. Your records show what you did.",
          "The best choice raises it with him first, with records, and uses the research committee if needed.",
        ],
        choices: [
          ["b", "Meet him with your records, explain your part, and go to the research committee if needed", "Your name is added as first author after the meeting.", "Clear records and a direct, respectful conversation usually fix it. The institution's committee is the next step if not."],
          ["h", "Accept it, since trainees have no real say in authorship and your thesis matters more", "Your work is lost, and the same happens to the next trainee.", "Staying silent lets an unfair practice continue. Authorship reflects who did the work, not rank."],
          ["p", "Post about it on social media, without naming him, to warn other trainees about such supervisors", "People guess who it is; you are called in for 'unprofessional conduct'.", "Going public first damages you, may be defamatory, and the paper stays the same."],
          ["p", "Email the journal editor directly and ask them to stop the paper before you have spoken to him", "The journal holds the paper, and your supervisor is furious that he heard it from them.", "The journal may act, but skipping the direct conversation sours the relationship. Raise it with him first."],
          ["a", "Ask the head of department informally for advice on how to raise it before you meet him", "She advises you to meet him with your records, which you then do.", "Getting advice is reasonable, but it adds a step and he may hear of it second hand. Speak to him directly."],
        ],
      },
    ],
    concept: "Research authorship ethics",
    point: "People who make a substantial contribution to the work should be authors. Keep records, raise it directly, then use the institution's research committee.",
    errors: ["Staying silent because of the power gap.", "Going public first.", "Not keeping records of your own work."],
    debrief: "The power gap makes silence feel safe, but silence lets an unfair practice repeat. The order of steps matters: records first, then a direct, calm conversation, then the formal committee. Recruiting, interviewing and analysing all the data is a substantial contribution by any standard, while attending two meetings is not. Keeping dated records from day one is what makes this a fact, not a feeling.",
  }),

  rich("wy-e014", {
    setting: "You are a psychology trainee in a community mental health clinic. The doctor's room is at the end of the corridor.",
    present: "Rahul, 25, in the waiting area, his elderly father, and about fifteen other patients and relatives.",
    history: "Rahul has epilepsy and depression. His father says he missed his epilepsy tablets for three days this week because the pharmacy had run out.",
    collateral: "His father shouts, “It happens sometimes. Hold him tight!”",
    observed: "Rahul suddenly falls from his chair, goes stiff, then starts jerking all over. A man is reaching for his arms; a woman is pushing a steel spoon towards his mouth.",
    culture: "Many people believe a person having a fit must be held down or given something to bite, or that a shoe or onion held to the nose will stop it.",
    beats: [
      {
        says: "A man shouts, “Put a spoon in his mouth so he doesn't bite his tongue!”",
        hints: [
          "Think about seizure first aid: what keeps him safe while it runs its course?",
          "Holding someone down or putting things in the mouth causes injuries. Timing it tells you when to call an ambulance.",
          "The best choice clears space, protects his head, times it and turns him on his side afterwards.",
        ],
        choices: [
          ["b", "Clear the space, cushion his head, time it, and turn him on his side once the jerking stops", "He recovers in two minutes and is checked by the doctor.", "Keeping him safe and timing it is what helps. If it goes beyond five minutes, it is an emergency and needs an ambulance."],
          ["h", "Hold his arms and legs down firmly with the others' help so that he does not hurt himself", "His shoulder is dislocated.", "Restraining a person during a seizure causes fractures and dislocations, and does not stop the seizure."],
          ["h", "Let them put a spoon or a folded cloth between his teeth to protect his tongue", "A tooth breaks and he chokes on a fragment.", "Objects in the mouth break teeth and can block his breathing. Nothing goes in the mouth."],
          ["p", "Run down the corridor to find the doctor and leave him with the other patients", "By the time you return, someone has forced the spoon in.", "Help is needed, but he should not be left. Send someone else for the doctor and stay with him."],
          ["a", "Send a relative to call the doctor, then kneel beside him and keep people back while it runs", "The doctor arrives as it ends; no one has timed it.", "Staying and keeping people back is good, but timing the seizure is what tells everyone when it has become an emergency."],
        ],
      },
    ],
    concept: "Seizure first aid",
    point: "Keep the person safe, do not restrain or put anything in the mouth, time the seizure, and place them on their side afterwards. Over five minutes is an emergency.",
    errors: ["Restraining the person.", "Putting objects in the mouth.", "Not timing the seizure."],
    debrief: "In a seizure, most harm comes from bystanders trying to help. The steps are simple: space, head cushioned, nothing in the mouth, no holding down, time it, then on the side. The missed tablets matter afterwards: tell the doctor so the supply problem is solved, since running out of epilepsy medicine is a common, preventable cause of fits.",
  }),

  rich("wy-r020", {
    setting: "You are a psychology trainee in a postnatal clinic at a district hospital in Lucknow, with the psychiatrist on the same floor.",
    present: "Fatima, 25, in the room with you. Her mother-in-law and the six-week-old baby wait in the corridor. Her husband works in Dubai.",
    history: "Her first baby was born six weeks ago by caesarean. Since the third week she has not slept even when the baby sleeps, has stopped eating properly and cries most days. There is no past psychiatric history.",
    collateral: "Her mother-in-law told the nurse, “She has weakness. She will not even hold the baby. In our time we just managed.”",
    observed: "She looks exhausted and avoids eye contact. She speaks slowly and becomes tearful when you ask about the baby. She has not looked towards the corridor once.",
    culture: "She moved to her in-laws' house after marriage. Mental health is rarely discussed at home, and 'weakness' is the family's word for her state.",
    beats: [
      {
        says: "“Sometimes I think my baby would be better without me.”",
        hints: [
          "Think about safety: whose safety could this sentence be about?",
          "After childbirth, this sentence can mean thoughts of suicide, and sometimes of harming the baby. Only direct questions tell you.",
          "The best choice asks her gently and directly about harming herself and the baby.",
        ],
        choices: [
          ["b", "Ask her gently and directly whether she has thoughts of harming herself or the baby", "She says she has thought of jumping from the terrace with the baby.", "Only a direct question finds this. Now the psychiatrist can see her today and both she and the baby can be kept safe."],
          ["h", "Reassure her that most new mothers feel overwhelmed at first and that it will soon pass", "She nods and says no more.", "Many do feel overwhelmed, but this sentence can signal suicidal and infant-harm thoughts. Reassurance before asking under-calls the risk."],
          ["h", "Tell her mother-in-law straight away that Fatima may be a danger to the baby", "The family takes the baby away and blames her; she stops speaking.", "Telling the family before assessing frightens her and brings blame instead of care. Assess first, then involve them well."],
          ["p", "Give her a postnatal depression questionnaire to fill in and book a review in a week", "Her score is high, but a week passes before anyone asks about harm.", "Screening helps, but you have not asked about harm today, and a week may be too long."],
          ["p", "Ask her how she has been feeling about the baby, and what kind of thoughts come at night", "She talks about feeling she is a bad mother; the session ends without the harm question.", "A gentle opening is good, but on its own it under-calls the risk. The harm question must be asked plainly now."],
        ],
      },
    ],
    concept: "Postpartum risk assessment",
    point: "Ask every distressed new mother directly about thoughts of harming herself and the baby. Postnatal depression and psychosis can carry risk to both.",
    errors: ["Normalising it as 'baby blues'.", "Involving family before assessing her.", "Screening without asking about harm today."],
    debrief: "'Baby blues' settle within about two weeks; Fatima has been unwell for three weeks, which points to postnatal depression. Her sentence is ambiguous, as distressed people often test whether it is safe to say more. Asking about harm to herself and to the baby, plainly and without alarm, is the only way to know. Once the risk is found, the psychiatrist sees her the same day and the family is brought in as support, not as judges.",
  }),

  rich("wy-a008", {
    setting: "You are a psychology trainee in a psychiatry OPD in Kolkata.",
    present: "Mr Bose, 40, a school clerk, and his wife, who brought him after he stopped sleeping.",
    history: "He has slept badly for three months and lost about five kilos. He has had a boundary dispute with his neighbour for two years, which got worse when a wall was built last winter. He has visited a tantrik twice.",
    collateral: "His wife says, “He has stopped going to the club. He sits on the balcony at night. He says everything is finished.”",
    observed: "He looks tired and low but is polite and clear. He speaks of the curse calmly and says many in his para (neighbourhood) believe such things happen.",
    culture: "Belief in curses and the evil eye is common in his community, and many families use rituals alongside medical care.",
    beats: [
      {
        says: "“My neighbour put a curse on me. That's why I can't sleep.”",
        hints: [
          "Think about his own explanation of the illness. What does it tell you, and what does he want?",
          "A belief shared in someone's culture is not a delusion. Ask how common it is and what he thinks will help.",
          "The best choice invites his story and his ideas about help, without arguing or labelling.",
        ],
        choices: [
          ["b", "“Tell me more about the curse, how it affects you, and what you think would help.”", "He wants a puja, and also help for his sleep and his low mood.", "Working with his explanation keeps him in treatment, and opens the door to his mood, sleep and any thoughts of ending his life."],
          ["h", "“Curses aren't real. What you have is called depression, and it is an illness.”", "He feels mocked and goes only to the tantrik.", "Arguing with a cultural belief closes the door. He stops seeing you as someone who understands him."],
          ["p", "Write 'possible delusion of persecution' and move on to checking for hallucinations", "The file now says he may be psychotic.", "A belief shared by his culture is not a delusion. Ask how common it is in his community first."],
          ["a", "Ask whether his family and neighbours also believe in curses of this kind", "His wife says yes, it is common, which helps you see it is cultural.", "Helpful context, but ask him first what it means to him and what he wants."],
          ["p", "Tell him the tantrik visits may be making it worse and that he should stop going", "He agrees in the room and keeps going in secret.", "Criticising his healer before understanding his view loses his trust. Ask what he thinks would help."],
        ],
      },
    ],
    concept: "Explanatory model of illness",
    point: "Ask patients what they think caused the illness and what would help. Treatment that fits their beliefs is more likely to be followed.",
    errors: ["Calling cultural beliefs delusions.", "Arguing with the belief.", "Skipping the patient's own view."],
    debrief: "Mr Bose's explanation tells you what he fears and what he will accept. Asking about it openly, then hearing that he wants a puja and also sleep, gives you a shared plan. Notice too what his wife says: 'everything is finished', sitting alone at night, weight loss. Those point to depression, and they mean you must ask him gently about hopelessness and thoughts of suicide today.",
  }),

  rich("wy-g055", {
    setting: "You are a psychology trainee on placement in a large hospital in Ahmedabad.",
    present: "You, alone in your rented room at 11:40 pm, with your phone.",
    history: "For four weeks your clinical supervisor has commented on your clothes and body during supervision. Last week he touched your shoulder and said you were his 'favourite'. Your placement assessment depends on his report.",
    collateral: "A senior trainee told you privately that he 'does this every year' and that last year's trainee left early.",
    observed: "He now sends messages late at night. You have kept screenshots of the last three.",
    culture: "Complaints against seniors are rare, and trainees fear being seen as troublemakers. Families may also advise staying quiet.",
    beats: [
      {
        says: "Tonight's message: “You looked lovely today. Coffee tomorrow, just us?”",
        hints: [
          "This is sexual harassment at work. Think about your safety and the formal route.",
          "Evidence and the workplace complaints committee protect you; silence and public fights usually do not.",
          "The best choice keeps a record and takes it to the internal complaints committee.",
        ],
        choices: [
          ["b", "Save the messages with dates, and take them to the hospital's internal complaints committee", "An inquiry starts, and you are moved to another supervisor.", "Every workplace in India with ten or more staff must have this committee. Evidence and the formal route protect you."],
          ["h", "Ignore it until the placement ends, so that your final report is not affected", "It gets worse, and next year's trainee is harmed.", "Harassment rarely stops on its own, and silence leaves you and others unprotected."],
          ["p", "Confront him angrily in front of the whole team at the next case conference", "He denies it, and the team is divided.", "A public confrontation without the formal route puts you at risk and lets him control the story."],
          ["a", "Reply that the messages must stop, keep all the screenshots, and speak to a senior you trust", "The messages stop for a week; you still need the committee when they start again.", "A clear written 'no' and records are good, but the committee is the route that protects you and others."],
          ["p", "Delete the messages so no one can say you encouraged him, and avoid him at work", "When he blocks your report, you have no evidence.", "Deleting evidence leaves you unprotected. Keep every message, whatever you decide."],
        ],
      },
      {
        says: "The committee asks whether you want to go ahead, as it may affect your placement.",
        context: "You have saved several messages.",
        hints: [
          "Think about what the process is for, and what protects you during it.",
          "The law protects complainants from being punished for complaining. You can ask for that protection.",
          "The best choice continues and asks for protection from retaliation.",
        ],
        choices: [
          ["b", "Go ahead, and ask for protection from retaliation, such as a different assessor", "He is disciplined, and you complete training elsewhere.", "The process exists to protect complainants, and you can ask for interim protection while it runs."],
          ["h", "Withdraw the complaint now so that your marks and your placement report are protected", "He goes on to the next trainee.", "Withdrawing out of fear leaves others at risk, and you lose the protection the process gives you."],
          ["p", "Ask the committee only to give him a quiet warning, with no inquiry and no record", "He feels untouchable and carries on.", "A warning without an inquiry may not change anything and leaves no record for the next complaint."],
          ["a", "Ask for two days to talk to someone you trust, and ask for a different assessor meanwhile", "You decide to go ahead after talking to your family.", "Reasonable, as long as the delay is short and protection starts now."],
        ],
      },
    ],
    concept: "Sexual harassment at work (POSH Act 2013)",
    point: "Keep evidence and use the internal complaints committee. The law requires workplaces to protect complainants from retaliation.",
    errors: ["Staying silent to protect marks.", "Confronting without evidence.", "Settling for an informal warning."],
    debrief: "This is harassment by someone who holds power over your future, which is exactly what the POSH Act's committee exists for. Records are your protection, so nothing is deleted. The formal route feels risky, but it is the only one that brings an inquiry and protection from retaliation. The senior trainee's story shows a pattern: staying quiet passes the harm on to the next person.",
  }),

  rich("wy-g026", {
    setting: "You are a counselling psychologist who shares a wellness centre in Pune with other therapists.",
    present: "You and a colleague, Rohit, over tea in the shared kitchen between sessions.",
    history: "Rohit has practised for three years. He tells you he 'releases trauma from the body' by massaging clients during psychotherapy. He has no training in any body-based therapy and no supervisor.",
    collateral: "The receptionist mentioned last month that one of his clients left mid-session in tears and did not return.",
    observed: "He sees mostly young women who have survived sexual abuse. He speaks about the technique with great enthusiasm.",
    culture: "Small practices often have no clinical lead, and colleagues avoid commenting on each other's work.",
    beats: [
      {
        says: "“You should try it. Clients love it.”",
        hints: [
          "Think about client safety and professional boundaries.",
          "Touch inside therapy, with abuse survivors and no training or supervision, puts clients at serious risk of harm.",
          "The best choice raises your concern with him plainly and points him to supervision.",
        ],
        choices: [
          ["b", "Tell him plainly he should stop and take it to a supervisor, and that you will report it if not", "He stops after a supervisor reviews his work.", "Speaking up early protects clients. If he continues, the concern goes to the professional body."],
          ["h", "Ask him to teach you the technique so that you can decide for yourself whether it helps", "Your own client later says she felt violated.", "Touch-based methods inside psychotherapy, without training, invite boundary violations."],
          ["h", "Say nothing, since how another therapist runs his own practice is his business", "His clients stay at risk.", "A concern about a colleague's practice that may harm clients should be raised, not ignored."],
          ["p", "Quietly stop referring your clients to him, without saying anything to him", "Your clients are safe, but his clients are not.", "Protecting only your own clients leaves his at risk. The concern still needs raising with him."],
          ["a", "Tell the centre's owner about it first and ask her to speak to him about how he works with clients", "The owner talks to him; he is defensive and feels you went behind his back.", "Using the centre's structure is reasonable, but a direct word with him first is usually fairer and faster."],
        ],
      },
    ],
    concept: "Boundary violations disguised as treatment",
    point: "Touch in therapy without training, consent and supervision is a boundary violation, especially with abuse survivors. Raise it with the colleague and report if it continues.",
    errors: ["Assuming a new method must be fine.", "Protecting only your own clients.", "Staying silent about a colleague."],
    debrief: "Three things together make this dangerous: touch, survivors of sexual abuse, and no training or supervision. The client who left in tears may be a sign of harm already done. The kindest and most honest step is a direct word: stop, get supervision. If he will not, your duty to his clients means reporting to the professional body. Silence between colleagues is how harm goes on.",
  }),

  rich("wy-e050", {
    setting: "You are a psychology trainee on a medical ward, helping the consultation-liaison psychiatry team at night.",
    present: "Mr Rao, 55, in bed 12, the night nurse, and his son, who is sleeping on a mat by the bed.",
    history: "He has liver cirrhosis from years of heavy drinking. His last drink was over two weeks ago, before admission three days ago for swollen legs. Since last night he is confused, drowsy by day and restless at night.",
    collateral: "His son says, “He has not passed stool for four days. Yesterday he did not know my name.”",
    observed: "He has a flapping tremor of the outstretched hands, is yellow in the eyes, and keeps pulling at his drip. He has a mild fever.",
    culture: "The family has brought home-made food and a local herbal powder 'for the liver', which he has been taking twice a day.",
    beats: [
      {
        says: "The night nurse asks, “Can we give him something to calm him down?”",
        hints: [
          "Think about why a man with liver failure has become confused.",
          "Liver failure, constipation and infection can cause confusion, and sedatives can make it much worse.",
          "The best choice asks the medical team to treat the cause and to avoid sedatives.",
        ],
        choices: [
          ["b", "Ask the medical team to look for the cause of his confusion tonight, and to avoid sedatives", "They treat his constipation and an infection, and his confusion clears in days.", "New confusion in liver disease is often from the liver failing, made worse by constipation or infection. The cause needs treating."],
          ["h", "Agree that a sleeping tablet would help, so that he settles and sleeps through the night", "He becomes deeply drowsy and is moved to intensive care.", "Sedatives can make liver-related confusion much worse, even cause coma. Medicine choices are the doctors' call."],
          ["h", "Suggest tying him to the bed overnight so that he does not pull at his drip", "He struggles all night and bruises his arms.", "Restraint treats nothing and causes harm. It is a last resort, decided by doctors, to prevent immediate harm."],
          ["p", "Ask his son to sit with him all night and keep him calm until the morning round", "He is calmer with his son, but the fever and constipation wait for the round.", "Family can help him feel safe, but the medical cause still needs treating tonight."],
          ["a", "Tell the doctor about the confusion and the fever, and mention the herbal powder the family brings", "The doctor examines him and asks about the powder, then treats the cause.", "Good information for the doctor, but also ask the team plainly to avoid sedation while they look for the cause."],
        ],
      },
    ],
    concept: "Confusion in liver failure",
    point: "New confusion in liver disease is often from the liver failing, made worse by constipation, infection or bleeding. Sedatives can make it worse; the cause must be treated.",
    errors: ["Sedating a confused patient.", "Missing a medical cause.", "Using restraint for restlessness."],
    debrief: "This is delirium, and the flapping tremor, yellow eyes and constipation point to the liver. His last drink was too long ago for withdrawal to explain it. The nurse wants calm tonight; the patient needs the cause treated. A trainee does not prescribe, but can make sure the team hears the whole picture: fever, constipation, the herbal powder, and the risk that sedation brings in liver failure.",
  }),
];
