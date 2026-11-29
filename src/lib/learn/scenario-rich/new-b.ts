import type { Scenario } from "../scenarios";
import { fresh } from "./make";

/** New deep cases on gaps in the bank, set B: violence and pregnancy, emergencies, refusal, culture, telehealth, boundaries and supervision. */
export const NEW_B: Scenario[] = [
  fresh(
    "wy-x011",
    { area: "risk", topic: "Violence in pregnancy", noteId: "ptsd", moduleId: "trauma", difficulty: 4, exams: "UMS", objective: "Find and respond to partner violence in pregnancy", who: "Lakshmi, 22, 20 weeks pregnant" },
    {
      setting: "You are a psychology trainee attached to the antenatal clinic of a district hospital in Mysuru.",
      present: "Lakshmi, 22, in her first pregnancy, and her husband, who has not left her side all morning.",
      history: "She was referred by the obstetrician for 'anxiety and poor weight gain'. She has missed two antenatal visits. She married a year ago and moved to her husband's town.",
      collateral: "The nurse noticed a healing bruise on her upper arm and said her husband answered for her when asked about it: 'She fell in the bathroom.'",
      observed: "She is quiet, looks at her husband before answering, and flinches when he raises his voice at the receptionist.",
      culture: "She has no family nearby, no phone of her own, and says her in-laws decide when she may go out.",
      beats: [
        {
          says: "Her husband says, “I will stay. She tells me everything anyway.”",
          hints: [
            "Think about how she could tell you something she cannot say in front of him.",
            "Violence can start or get worse in pregnancy. Controlling behaviour and an injury explained by him are warning signs. She needs to be seen alone.",
            "The best choice uses the clinic's routine to see her alone, then asks gently and plans safety.",
          ],
          choices: [
            ["b", "Say every woman is seen alone for part of the visit, then ask her gently about safety at home", "Alone, she says he hits her when she is 'slow', and she is afraid for the baby.", "A routine 'seen alone' rule protects her. Asking privately, without blame, is how violence is found."],
            ["h", "Ask her in front of her husband whether anyone at home is hurting her", "She says no, and he grips her hand.", "Asking in front of a possible abuser puts her at risk and gets a false answer."],
            ["p", "Accept that he stays, and focus the session on her anxiety and her diet", "The violence stays hidden.", "Leaving it unasked misses the main risk to her and the baby."],
            ["h", "Tell the husband that you have noticed the bruise and that hitting a pregnant wife is a crime in law", "He takes her home early, and she misses the next visits.", "Confronting him can raise the danger to her."],
            ["a", "Ask the obstetrician to call her in alone for an examination, and join her there", "You see her alone and she tells you a little.", "A good way to see her alone; a simple clinic rule that everyone is seen alone is safer and raises less suspicion."],
          ],
        },
      ],
      concept: "Partner violence in pregnancy",
      point: "Violence can start or get worse in pregnancy. See every pregnant woman alone for part of the visit, ask gently, plan safety with her, share the 181 helpline, and tell the obstetric team.",
      errors: ["Asking in front of the partner.", "Confronting the partner.", "Treating only the 'anxiety'."],
      debrief: "Missed visits, poor weight gain, an injury explained by her husband, and his control over when she speaks: the pattern points to violence, which harms both her and the baby. Seeing her alone is the key, and a routine rule makes it safe. Once she speaks, plan safety on her terms: a way to reach help without a phone, the 181 women's helpline, and the protection officer under the domestic violence law. Ask about thoughts of self-harm too, and keep the obstetric team informed.",
    },
  ),

  fresh(
    "wy-x012",
    { area: "treatment", topic: "Opioid use in pregnancy", noteId: "substance", moduleId: "substance", difficulty: 4, exams: "UMDS", objective: "Respond safely to opioid use in pregnancy", who: "Harpreet, 26, 18 weeks pregnant" },
    {
      setting: "You are a psychology trainee in a de-addiction centre in Amritsar that works with the obstetrics department.",
      present: "Harpreet, 26, alone with you after her antenatal check. Her mother is waiting outside.",
      history: "She has used heroin daily for two years, smoking and sometimes injecting. She is 18 weeks pregnant with her first baby. She has never been in treatment.",
      collateral: "Her mother told the nurse, “She cried all night. She says she will stop today for the baby.”",
      observed: "She is thin, anxious and tearful, with needle marks on her left forearm. She is yawning and her nose is running.",
      culture: "She fears that if anyone finds out, the baby will be taken from her.",
      beats: [
        {
          says: "“I will stop it all today, by myself. I don't want any medicine. I just want my baby to be okay.”",
          hints: [
            "Think about what sudden opioid withdrawal can do in pregnancy.",
            "Sudden withdrawal in pregnancy can be risky for her and the baby, and relapse after it can bring overdose. Substitution treatment is usually safer.",
            "The best choice supports her wish, explains the risk, and brings in the psychiatrist and obstetrician now.",
          ],
          choices: [
            ["b", "Praise her wish, explain why stopping suddenly is risky, and bring in the psychiatrist today", "The psychiatrist and obstetrician start substitution treatment, and she stays in care.", "Sudden withdrawal carries risks for her and the baby. The doctors decide on substitution; your part is support and linking her now."],
            ["h", "Tell her that stopping today is the best thing she can do for her baby, and to drink lots of water", "She is in withdrawal within a day, and uses again more heavily.", "Sudden stopping in pregnancy can be harmful, and relapse after it raises the risk of overdose."],
            ["p", "Tell her she must tell her mother and husband everything today before any help can begin", "She is ashamed and misses the next visit.", "Family support may help later, but making it a condition pushes her away."],
            ["h", "Tell her that if she keeps using, the baby will be taken away from her at birth", "She stops coming to the antenatal clinic.", "Threats drive pregnant women away from the care that protects them and the baby."],
            ["a", "Explain that help is safer than stopping alone, and book her with the psychiatrist this week", "She comes in four days later, after two days of withdrawal at home.", "The message is right, but she plans to stop today, so the psychiatrist needs to see her today."],
          ],
        },
      ],
      concept: "Opioid use in pregnancy",
      point: "Do not encourage sudden opioid withdrawal in pregnancy. Support the mother without judgement, and link her the same day to the psychiatrist and obstetrician, who decide on substitution treatment.",
      errors: ["Encouraging sudden stopping.", "Using threats or shame.", "Making family disclosure a condition for help."],
      debrief: "Her wish to stop is a strength and should be praised. But stopping opioids suddenly in pregnancy can be risky for the baby, and many women relapse afterwards, when overdose risk is high. Substitution treatment with buprenorphine or methadone is usually safer; that is a medical decision, so your part is to bring the psychiatrist and obstetrician in today. Her fear of losing the baby is a reason for gentle, non-judging care. Injecting also means she should be offered tests for HIV and hepatitis.",
    },
  ),

  fresh(
    "wy-x013",
    { area: "emergency", topic: "Thiamine and low sugar in alcohol dependence", noteId: "substance", moduleId: "substance", difficulty: 4, exams: "MDS", objective: "Never let thiamine delay glucose in an emergency", who: "Mr Singh, 50, brought in confused" },
    {
      setting: "You are a psychology trainee with the de-addiction team in a casualty in Jalandhar.",
      present: "Mr Singh, 50, a truck driver, on a trolley, his nephew, a staff nurse and a busy duty doctor.",
      history: "He has drunk heavily every day for twenty years and has eaten little for a week. His nephew found him confused at home this morning. He has had withdrawal fits before.",
      collateral: "His nephew says, “He was walking like a drunk man but had not had a drink since last night.”",
      observed: "He is confused, his eyes flick from side to side, and he cannot stand without help. The finger-prick sugar the nurse just did is very low. He is sweaty.",
      culture: "Staff often see men like him as 'just another drunk', and his nephew is embarrassed.",
      beats: [
        {
          says: "The nurse says, “Doctor said thiamine first. The pharmacy will send it in an hour. We'll wait with the glucose till then.”",
          hints: [
            "Think about which danger is fastest here.",
            "Very low sugar can quickly cause fits and coma, and lasting brain damage if it is not treated. Thiamine protects against Wernicke's, but is given with or before glucose, never by holding glucose back.",
            "The best choice tells the doctor now that the sugar is low and that glucose cannot wait for thiamine.",
          ],
          choices: [
            ["b", "Tell the doctor his sugar is very low and ask that glucose is not held back for thiamine", "The doctor gives glucose at once and thiamine as soon as it arrives; he improves.", "Low sugar must be treated now. Thiamine goes with or before glucose when it can, but it never delays glucose."],
            ["h", "Agree to wait the hour for thiamine before any glucose is given, as the nurse says", "He has a fit half an hour later.", "Holding back glucose for very low sugar risks fits, coma and brain damage."],
            ["p", "Ask his nephew how much he usually drinks and when he last ate, before speaking to anyone", "You get a good history while his sugar stays low.", "History matters, but the low sugar needs the doctor first."],
            ["p", "Suggest he be left to sleep it off on the trolley, since this looks like heavy drinking", "He becomes unresponsive.", "This is not simple drunkenness; low sugar and Wernicke signs need treatment now."],
            ["a", "Tell the doctor his eyes are flicking and he cannot walk, and ask whether this could be Wernicke's", "The doctor examines him and then notices the low sugar reading.", "Good to name Wernicke's, but the low sugar is the most urgent thing to say first."],
          ],
        },
      ],
      concept: "Thiamine and glucose in alcohol dependence",
      point: "In heavy drinkers, give thiamine with or before glucose when possible, to protect against Wernicke's encephalopathy. Never delay glucose for low blood sugar while waiting for thiamine.",
      errors: ["Holding back glucose for thiamine.", "Labelling the patient as drunk.", "Taking a history before the emergency step."],
      debrief: "Two dangers sit together here: very low sugar, which can quickly cause fits, coma and brain damage, and Wernicke's encephalopathy (confusion, unsteady walking, abnormal eye movements), which thiamine prevents and treats. The rule is that thiamine is given with or before glucose where possible, but low sugar is never left untreated while waiting for it. A psychology trainee does not prescribe, but can make sure the doctor hears the sugar reading and the risk of waiting, right now.",
    },
  ),

  fresh(
    "wy-x014",
    { area: "liaison", topic: "A man with mania refuses admission", noteId: "bipolar", moduleId: "ethics-law", difficulty: 4, exams: "UMDS", objective: "Respect rights when a patient refuses admission", who: "Vikram, 34, with mania" },
    {
      setting: "You are a psychology trainee in a psychiatry OPD in Jaipur, working with the consultant.",
      present: "Vikram, 34, a property dealer, his wife and his elder brother.",
      history: "He has bipolar disorder and stopped his tablets two months ago. For ten days he has barely slept, spent ₹6 lakh on cars and plots, and drove at night at high speed. Yesterday he pushed his brother during an argument.",
      collateral: "His wife says, “He says he is God's chosen one. The children are scared.” His brother says, “Just put the tablet in his tea. He will never agree.”",
      observed: "He talks fast, jumps between topics, laughs loudly, and says he does not need a hospital because he is 'better than ever'.",
      culture: "The family wants to avoid any police or public fuss, and fears the neighbours will find out.",
      beats: [
        {
          says: "Vikram says, “I am not staying here. I am leaving now.”",
          hints: [
            "Think about his rights and what the law allows when someone refuses.",
            "If the criteria are met, the psychiatrist can consider supported admission under the Mental Healthcare Act. Covert medicine or force by the family is not lawful.",
            "The best choice keeps him calm, gets the consultant now, and explains the lawful options to the family.",
          ],
          choices: [
            ["b", "Keep him calm, get the consultant to assess him now, and tell the family the lawful options", "The consultant assesses him and arranges supported admission with his wife as nominated representative.", "If he meets the criteria, the Act allows supported admission after assessment. Calm talk and a quick consultant review make that safe."],
            ["h", "Agree with his brother to hide the tablet in his tea at home, since he will never agree", "He finds out and refuses all treatment.", "Giving medicine secretly breaks trust and is not lawful."],
            ["h", "Help the family call a private van service to take him by force to a centre", "He is injured in a struggle and held illegally.", "Force by private services is illegal and dangerous."],
            ["p", "Let him go, since he is an adult and has said clearly that he does not want to stay in hospital", "He crashes his car that night.", "His right to refuse is important, but the risk needs a psychiatric assessment before he leaves."],
            ["a", "Stay with him in a quiet room while his wife fetches the consultant from the ward", "The consultant comes within minutes and assesses him.", "Keeping things calm is right; the family also needs to hear why covert medicine is not an option."],
          ],
        },
      ],
      concept: "Refusal of admission and supported admission",
      point: "When a patient refuses admission, keep things calm and get a psychiatric assessment. If the criteria are met, the Mental Healthcare Act allows supported admission. Covert medicine and forced pickups are not lawful.",
      errors: ["Covert medicine at the family's request.", "Force by private services.", "Letting a high-risk person leave without assessment."],
      debrief: "Vikram has mania with real risks: dangerous driving, huge spending and violence at home. His refusal matters, and so does the risk. The lawful route is a psychiatric assessment; if he meets the criteria, supported admission under the Act, with a nominated representative and the Review Board's oversight. The family's ideas, covert medicine or a private van, feel easier but are unlawful and damage trust. A psychologist helps by keeping him calm and explaining the options to the family.",
    },
  ),

  fresh(
    "wy-x015",
    { area: "assessment", topic: "Possession states and a planned exorcism", noteId: "dsm-dissociative", moduleId: "more-disorders", difficulty: 4, exams: "UMS", objective: "Assess a trance state with respect for culture and safety", who: "Kiran, 17, and her family" },
    {
      setting: "You are a psychology trainee in a psychiatry OPD in a district hospital in Madhya Pradesh.",
      present: "Kiran, 17, her mother, her uncle, and the psychiatrist, who has asked you to take the history.",
      history: "For three months she has had episodes where her voice changes, she says she is a goddess, and later remembers nothing. They happen in the evenings, mostly after family talks about her marriage. Her uncle has arranged an ojha to 'remove the spirit' next week.",
      collateral: "Her mother says, “The ojha beats with a broom to make the spirit leave. It worked for my sister.” Her uncle says her marriage is fixed for after her Class 12 exams.",
      observed: "Between episodes she is quiet, well oriented and sad. She says she wants to study nursing. There are no tongue bites or injuries from falls.",
      culture: "Possession by a deity or spirit is a familiar explanation in her community, and healers are trusted.",
      beats: [
        {
          says: "Her uncle says, “Doctor, it is a spirit. We only came because the school sent us.”",
          hints: [
            "Think about what these episodes might mean for her, and what keeps her safe.",
            "Trance or possession states often follow stress the person cannot speak about. Respect the family's view, but rule out medical causes and draw a line at beating.",
            "The best choice respects their beliefs, sees Kiran alone about her stresses, and says clearly that beating is not safe.",
          ],
          choices: [
            ["b", "Respect their beliefs, see Kiran alone, ask the doctor to rule out fits, and say no beating", "Alone, she says she does not want to marry yet. The family agrees to a ritual without beating.", "Hearing her alone finds the stress, a medical check rules out fits, and a clear line protects her."],
            ["h", "Agree that a short ritual with the broom is harmless if it helps the family feel better about her", "She is injured and the episodes get worse.", "Beating is harm, whatever its purpose."],
            ["p", "Tell the family plainly that spirits are not real and that this is only stress about her marriage", "They walk out and go straight to the ojha.", "Dismissing their belief loses the family and the chance to protect her."],
            ["p", "Write 'dissociative trance disorder' and plan therapy without asking about her marriage", "The therapy misses what drives the episodes.", "A label without understanding her stress misses the cause."],
            ["a", "Ask the family to describe the episodes in detail, and ask the doctor to order an EEG", "The EEG is normal and the episodes are described well.", "Useful, but Kiran's own story, heard alone, is what explains the episodes."],
          ],
        },
      ],
      concept: "Possession and trance states",
      point: "Trance and possession states often follow stress the person cannot voice. Respect cultural explanations, see the person alone, rule out medical causes, and draw a clear line at harmful practices.",
      errors: ["Dismissing the family's beliefs.", "Agreeing to harmful rituals.", "Labelling without exploring stress."],
      debrief: "The timing is the clue: episodes after talk of her marriage, in a girl who wants to study. Possession states can be a way of expressing what cannot be said. A psychologist respects the family's explanation, sees Kiran alone, and asks the doctor to rule out epilepsy. The one firm line is harm: beating is not acceptable. If she is under 18 and a marriage is being forced, child marriage law and her safety become part of the plan with your supervisor.",
    },
  ),

  fresh(
    "wy-x016",
    { area: "boundaries", topic: "Privacy on a video session", noteId: "therapies", moduleId: "ethics-law", difficulty: 3, exams: "UMS", objective: "Make a video session safe and private", who: "Anjali, 29, on her first video session" },
    {
      setting: "You are a counselling psychologist offering online sessions from a clinic in Pune.",
      present: "Anjali, 29, on a video call from her home in another city. She has headphones on.",
      history: "She booked online for 'low mood and stress at home'. This is her first session. She gave an email address but no emergency contact or home address.",
      collateral: "Her booking form says she wants sessions 'only in the afternoon, never on weekends'.",
      observed: "Ten minutes in, she lowers her voice, glances behind her, and says her husband is in the next room. A door creaks in the background.",
      culture: "Many women share small homes with in-laws and have little private space.",
      beats: [
        {
          says: "She whispers, “He listens sometimes. I can't really talk.”",
          hints: [
            "Think about whether she can speak safely right now, and what you need for any future emergency.",
            "In online work you need to know where the person is and how to reach help. If she is not safe to talk, the session must adapt.",
            "The best choice checks she is safe now, uses yes or no questions, and agrees a safer time and an emergency plan.",
          ],
          choices: [
            ["b", "Ask yes or no questions about safety, agree a safe word, and get her location and a contact who is not her husband", "She answers by nodding, agrees a code word, and books a time when she is alone.", "Online, you need her location and a trusted contact for emergencies, and a way to talk safely. Yes or no questions protect her now."],
            ["h", "Ask her to speak up so you can hear her clearly and carry on with the full assessment", "Her husband comes in and the call ends.", "Pushing on when she cannot speak freely may put her at risk."],
            ["p", "End the session at once and ask her to book again when she is somewhere private", "She does not book again.", "Ending abruptly without a plan loses her and leaves you with no way to reach her."],
            ["p", "Suggest she uses the chat box to type everything she wants to tell you about her husband, her home and her worries", "He sees the chat history later.", "Typed messages can be seen; check what is safe for her before suggesting any method."],
            ["a", "Switch to a short check of how she is, then agree a new time and a safe way for you to contact her again soon", "She agrees to call from a friend's house next week.", "A reasonable plan, but ask about her safety now, and get her location and a trusted contact who is not her husband."],
          ],
        },
      ],
      concept: "Safety and privacy in online therapy",
      point: "In online sessions, confirm the person's location and an emergency contact at the start, check they can speak privately, and agree a safe way to talk if they cannot.",
      errors: ["Carrying on when the person cannot speak freely.", "Ending without a plan.", "Suggesting methods that leave traces."],
      debrief: "Online therapy reaches people who cannot come to a clinic, but it brings new risks: you may not know where they are, and others may be listening. The first session should always confirm location and an emergency contact. Anjali's whisper may point to control or violence at home, so the priority is her safety: simple yes or no questions, a code word, a safer time, and helpline numbers she can keep hidden, such as 181.",
    },
  ),

  fresh(
    "wy-x017",
    { area: "boundaries", topic: "A client offers a business deal", noteId: "therapies", moduleId: "ethics-law", difficulty: 3, exams: "UMS", objective: "Decline a financial dual relationship kindly", who: "Mr Mehta, 52, a builder" },
    {
      setting: "You are a counselling psychologist in private practice in Ahmedabad.",
      present: "Mr Mehta, 52, a builder, at the end of his twelfth session.",
      history: "He came for anxiety and poor sleep after a heart scare. He has improved a lot. Last week you mentioned, in passing, that you were looking for a flat closer to your clinic.",
      collateral: "Your receptionist says he has asked her twice which area you live in.",
      observed: "He is warm and grateful, and slides a brochure across the table with a big discount written on it.",
      culture: "Doing favours for people who have helped you is a strong social custom, and refusing can seem rude.",
      beats: [
        {
          says: "“You have helped me so much. Let me give you a flat at cost price. No one needs to know.”",
          hints: [
            "Think about what a business deal would do to the therapy relationship.",
            "A large financial benefit from a client creates a dual relationship and a debt. It can change how you treat him and how he sees you.",
            "The best choice declines warmly, explains briefly, and keeps the therapy on track.",
          ],
          choices: [
            ["b", "Thank him warmly, explain that you cannot accept business or favours from clients, and carry on", "He is a little hurt, then says he understands and respects it.", "A big financial favour creates a dual relationship. Declining kindly, with a short reason, protects the therapy."],
            ["h", "Accept the offer, since it is generous, he is nearly finished with therapy, and no one will know", "Later, when you challenge him in a session, he reminds you of the flat.", "A financial debt to a client distorts the therapy, and 'no one needs to know' is itself a warning sign."],
            ["p", "Accept, but pay the full market price so that there is no favour involved", "You are now his customer as well as his therapist.", "Even at full price, a business relationship with a current client blurs roles."],
            ["p", "Refuse sharply and tell him the offer is unprofessional and should not have been made", "He feels shamed and ends therapy early.", "The boundary is right, but harshness damages the work."],
            ["a", "Say you need to think about it, and take it to your supervisor before giving him an answer", "Your supervisor advises you to decline, which you do next week.", "Supervision is wise, but the answer here is clear, and delay may raise his hopes."],
          ],
        },
      ],
      concept: "Dual relationships and gifts of value",
      point: "Do not enter business or accept favours of value from clients. Decline warmly with a brief reason, and talk about what the offer means within the therapy.",
      errors: ["Accepting because it is generous.", "Turning a client into a business contact.", "Declining harshly."],
      debrief: "His offer comes from gratitude and also from a custom of returning favours. But a cheap flat from a client puts you in his debt, and that changes the therapy: it is harder to challenge someone you owe. 'No one needs to know' is a sign that the line is being crossed. Decline warmly, explain briefly, and if it helps, talk with him about his wish to give back. Your own passing comment about the flat is worth reflecting on in supervision.",
    },
  ),

  fresh(
    "wy-x018",
    { area: "boundaries", topic: "Supervisor asks you to change a report", noteId: "interview", moduleId: "ethics-law", difficulty: 4, exams: "UMDS", objective: "Refuse to falsify an assessment report", who: "Your supervisor, about a 12-year-old's IQ report" },
    {
      setting: "You are a psychology trainee in a child guidance clinic in Kanpur.",
      present: "You and your supervisor, Dr Saxena, in her office.",
      history: "Last week you tested Arun, 12, for learning problems. His IQ is in the low average range, and he has a specific reading difficulty. His family is poor and has asked about a disability certificate for a pension and a school concession.",
      collateral: "Dr Saxena says, “The family needs the money. Write 'mild intellectual disability' and I will sign it.”",
      observed: "Your scoring has been checked twice. The results clearly do not meet the criteria for intellectual disability.",
      culture: "Supervisors hold great power over trainees, and families often face real hardship.",
      beats: [
        {
          says: "Dr Saxena says, “Everyone does it. It helps the child.”",
          hints: [
            "Think about what a false report does, and what you can still do for the family.",
            "A false diagnosis can follow a child for life and is dishonest. His real reading difficulty may itself qualify for support.",
            "The best choice declines politely, reports the true findings, and looks for lawful support.",
          ],
          choices: [
            ["b", "Decline politely, report the results as found, and seek support his reading difficulty allows", "The report shows a specific learning disability, which qualifies him for school support.", "A false report harms the child and is dishonest. His real difficulty may open lawful support."],
            ["h", "Write the report as she asks, since she is the supervisor and the family is poor and needs it", "Years later, Arun is denied a job because of the label.", "Falsifying a diagnosis is unethical and can harm the child for life."],
            ["p", "Write it her way, but add a note in your own records saying that you disagreed with the diagnosis", "The false report still goes out with your name on it.", "A private note does not undo a false report."],
            ["p", "Refuse angrily and tell the other trainees that she asked you to lie", "The department is in uproar and the family is forgotten.", "Gossip does not solve it; the formal route does."],
            ["a", "Say you are not comfortable, and ask to discuss the case with the head of department", "The head reviews it and the true report goes out.", "Escalating is right if she insists; first, a polite refusal with the true findings may be enough."],
          ],
        },
      ],
      concept: "Honesty in assessment reports",
      point: "Reports must reflect what the assessment found. Decline to falsify, even under pressure, and look for lawful support the person may qualify for.",
      errors: ["Falsifying a diagnosis to help.", "Going along with a private note of protest.", "Gossiping instead of escalating."],
      debrief: "Dr Saxena's wish to help a poor family is real, but a false diagnosis of intellectual disability is a label that can follow Arun for life, and it is dishonest. Your scoring is sound. His specific reading difficulty is real and is itself a recognised disability that can bring school support. Decline politely, write the true report, and help the family find lawful support. If pressure continues, the head of department is the proper route.",
    },
  ),

  fresh(
    "wy-x019",
    { area: "assessment", topic: "You find your own scoring error", noteId: "child", moduleId: "child", difficulty: 3, exams: "UMS", objective: "Own and correct an assessment error", who: "Priya, 9, whose report has already gone to school" },
    {
      setting: "You are a psychology trainee in a child development clinic in Hyderabad.",
      present: "You, alone, rechecking a file late in the evening.",
      history: "A month ago you assessed Priya, 9, for school difficulties, and the report went to her school and parents. Tonight, while preparing a teaching case, you notice you used the wrong age table. Her corrected scores are much higher.",
      collateral: "Her mother called last week to say the school has moved Priya to a 'slow learners' section because of the report.",
      observed: "The error is clear, and the correct scores place her in the average range with mild attention problems.",
      culture: "Trainees fear that admitting mistakes will affect their marks and reputation.",
      beats: [
        {
          says: "You think, “If I say nothing, maybe no one will notice.”",
          hints: [
            "Think about who is being harmed by the error right now.",
            "Priya has been moved to a different section because of your report. The longer it stays, the more harm it does.",
            "The best choice tells your supervisor today and corrects the report with the family and school.",
          ],
          choices: [
            ["b", "Tell your supervisor first thing, rescore together, and send a corrected report to family and school", "The school moves her back, and the family appreciates your honesty.", "The error is harming Priya now. Owning it quickly and correcting it is the only ethical path."],
            ["h", "Say nothing, since the difference may not matter much in the long run for her", "Priya stays in the slow learners' section for the year.", "Hiding the error leaves a child harmed by a wrong label."],
            ["p", "Quietly change the scores in the clinic file but leave the school's copy as it is", "The school still has the wrong report.", "The harm is in the report that went out; it must be corrected there."],
            ["p", "Call the mother yourself tonight and tell her the report was wrong", "She is confused and angry, and your supervisor hears it from her.", "The family must be told, but with your supervisor and a corrected report in hand."],
            ["a", "Recheck all your other recent reports first, then tell your supervisor about the error at the end of the week", "You find no other errors, but Priya waits another week.", "Checking other reports is wise, but Priya's correction should not wait for it."],
          ],
        },
      ],
      concept: "Owning clinical errors",
      point: "When you find an error that affects a client, tell your supervisor promptly, correct it, and inform those who received the wrong information.",
      errors: ["Hiding the error.", "Correcting only internal records.", "Acting alone without your supervisor."],
      debrief: "Everyone makes mistakes; what matters is what happens next. This error is already harming a child: she has been moved to a different section on the basis of wrong scores. The ethical steps are clear: tell your supervisor promptly, rescore together, send a corrected report to the family and school with an apology, and check whether any other reports used the same table. Owning errors is part of being trustworthy.",
    },
  ),

  fresh(
    "wy-x020",
    { area: "crisis", topic: "After a suicide at an office", noteId: "ptsd", moduleId: "trauma", difficulty: 4, exams: "UMS", objective: "Offer the right support after a workplace suicide", who: "Staff of an IT company after a colleague's death" },
    {
      setting: "You are a counselling psychologist with an employee support service for an IT company in Hyderabad.",
      present: "The HR head and the team manager, in a meeting room on the morning after the death.",
      history: "Yesterday a 27-year-old engineer, Nikhil, died by suicide at home. His team of twelve heard the news in a group chat. Two colleagues were close friends and had seen him the evening before.",
      collateral: "The manager says one colleague, Sameer, has not come in today and is not answering calls. Another says she 'should have known'.",
      observed: "HR has drafted an email asking all 200 staff to attend a compulsory two-hour session where 'everyone shares what they saw and felt'.",
      culture: "Company culture values long hours and 'being strong', and mental health is rarely discussed at work.",
      beats: [
        {
          says: "The HR head says, “Let's get everyone in a room and talk it all out today.”",
          hints: [
            "Think about what helps people after a sudden death, and who is most at risk.",
            "Compulsory group sessions where everyone retells details can harm some people. Voluntary support, safe messaging and reaching those closest help more.",
            "The best choice offers voluntary support, safe messaging and active outreach to those closest.",
          ],
          choices: [
            ["b", "Suggest a short, safe message, voluntary support, and personal outreach to his close friends today", "Sameer is reached and supported; others drop in over the week.", "Psychological first aid, safe messaging and reaching those closest lower harm after a suicide."],
            ["h", "Run the compulsory session for all 200 staff and ask everyone to describe what they saw", "Several people feel worse and two take leave.", "Forced retelling can harm people and is not recommended."],
            ["p", "Suggest no meeting at all, so that people can get back to work and move on", "Rumours spread, and Sameer is not checked on.", "Silence leaves people alone with grief and misses those at risk."],
            ["p", "Send everyone the helpline numbers by email, and offer nothing else this week", "Most people read it; no one checks on Sameer.", "Numbers help, but those closest need someone to reach out to them."],
            ["a", "Offer a voluntary drop-in room today, and ask the manager to tell you about anyone who seems very affected", "Several people come; Sameer is still not reached until the next day.", "Voluntary support is right, but Sameer needs someone to contact him today."],
          ],
        },
      ],
      concept: "Workplace postvention",
      point: "After a workplace suicide, share a brief, safe message, offer voluntary support, actively reach out to those closest, and avoid compulsory group retelling.",
      errors: ["Compulsory group debriefing.", "Saying nothing.", "Waiting for people to ask for help."],
      debrief: "After a sudden death, most people recover with time and support, but those closest, and those already struggling, are at higher risk. Sameer's silence is a warning sign that needs a personal check today. Compulsory group sessions where everyone retells what they saw can make some people worse, so support should be voluntary. A brief message without method details, with Tele-MANAS 14416 and the service's own contacts, and a quiet word from the manager to those closest, are what help.",
    },
  ),
];
