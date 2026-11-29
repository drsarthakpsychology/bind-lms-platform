import type { Scenario } from "../scenarios";
import { rich } from "./make";

/** Deep cases, batch C. */
export const RICH_C: Scenario[] = [
  rich("wy-c034", {
    setting: "You are the staff counsellor at a medical college hospital in Nagpur.",
    present: "Dr Pallavi, 26, a junior resident in medicine, alone in your office. She came during her break.",
    history: "Two nights ago, on a 36-hour shift, a 19-year-old patient she was looking after died suddenly of a bleed. She has not slept since and keeps replaying the night. She is back on duty tomorrow.",
    collateral: "Her seniors told her, 'It happens. Move on.' A friend in her batch called you because Pallavi 'stopped replying to everyone'.",
    observed: "She has dark circles, speaks quickly and keeps saying 'I should have'. She has a strip of sleeping tablets in her bag, which she says she took from the ward.",
    culture: "In medical training, distress is often seen as weakness, and residents fear it will affect their career.",
    beats: [
      {
        says: "“It's my fault. I should have seen it. I don't deserve to be a doctor.”",
        hints: [
          "Think about her as a person in distress first, not as a doctor.",
          "Self-blame, no sleep and 'I don't deserve' after a death can carry risk, and she has tablets. Listening and asking matter more than reassurance.",
          "The best choice listens, asks about risk, and links her with support.",
        ],
        choices: [
          ["b", "Listen, ask gently whether she has thought of harming herself, and offer peer support", "She feels heard, admits dark thoughts, and gives you the tablets.", "Doctors after a patient death are at real risk. Asking directly, with the tablets in her bag, is what keeps her safe."],
          ["h", "Tell her doctors must be tough and that losing patients is simply part of the job", "She hides her distress and stops coming.", "Telling doctors to be tough silences distress and leaves risk unseen."],
          ["a", "Tell her straight away it was not her fault, then ask how she has been sleeping and coping", "She relaxes a little and talks about the night, but you have not yet asked about the tablets.", "Kind and partly right, but a quick verdict may not ring true, and the risk question still needs asking."],
          ["p", "Suggest she take a week's leave to rest at home with her family and come back when she feels better", "She goes home alone with the tablets.", "Rest may help, but alone at home with these thoughts and means, she needs a risk check and support first."],
          ["p", "Talk through the case with her in detail to work out together whether she really did miss something", "She becomes more distressed with each detail.", "Case review has its place later, with seniors. Today she needs to be heard and kept safe."],
        ],
      },
    ],
    concept: "Second victim support",
    point: "Clinicians involved in a patient death often feel intense guilt and can be at risk. Listen, ask about risk, and offer peer support.",
    errors: ["'Be tough' culture.", "Quick reassurance without listening.", "Sending them away alone."],
    debrief: "Pallavi is a 'second victim': a clinician harmed by a patient's death. Self-blame, no sleep, 'I don't deserve' and tablets taken from the ward together mean you must ask plainly about suicide. Doctors have higher suicide rates than the general population and easy access to means. Listening first, asking directly, removing means and linking her to support is the job. A review of the case can come later, in a fair, blame-free way.",
  }),

  rich("wy-e049", {
    setting: "You are a psychology trainee at the front desk of a busy psychiatry OPD in Kolkata.",
    present: "Biswajit, 35, alone, pacing near the door. Twenty patients are ahead of him. The psychiatrist is in her room.",
    history: "He has waited two hours. His file says he took an overdose of his mother's tablets last year and was admitted for a week. He stopped coming for follow-up four months ago.",
    collateral: "A woman sitting near him tells you, “He has been saying he cannot take it any more, to himself, for an hour.”",
    observed: "He is restless, his eyes are red, and he smells faintly of alcohol. He checks his phone and the exit repeatedly.",
    culture: "OPD staff are used to angry, impatient patients, and threats are often treated as pressure to jump the queue.",
    beats: [
      {
        says: "“If I have to wait any longer, I'll go home and finish it.”",
        hints: [
          "Think about how serious this is and how soon something could happen.",
          "A stated intent to die, with a past overdose and alcohol on board, is high risk. A waiting room is not a safe place.",
          "The best choice stays with him and gets him seen now.",
        ],
        choices: [
          ["b", "Stay with him, or ask a colleague to, and tell the psychiatrist he needs to be seen now", "He is seen at once and admitted for the night.", "A stated intent to die with a past attempt is high risk. He must not be left to wait or to walk out."],
          ["h", "Ask him to be patient and wait his turn, since the doctor sees everyone in order", "He leaves the OPD without being seen.", "Making a high-risk person wait in turn under-calls the risk and may cost his life."],
          ["h", "Tell him firmly that threats will not get him seen any faster than the others here", "He walks out, shouting that no one cares.", "Treating a stated intent to die as manipulation dismisses real risk."],
          ["p", "Give him the Tele-MANAS number, 14416, and ask him to call if it gets any worse tonight", "He takes the slip and leaves.", "A helpline number is not enough when he is saying this now, in front of you. He needs to be seen today."],
          ["a", "Take him to a quiet room, ask him about his plan, and then go to tell the psychiatrist", "He tells you about tablets at home, and is seen soon after.", "Asking is good, but do not leave him alone while you go; send someone or call so that he is never by himself."],
        ],
      },
    ],
    concept: "Triage of suicide risk",
    point: "A person who says they will end their life now must not be left to wait. Stay with them and get them seen urgently.",
    errors: ["Making them wait their turn.", "Calling it manipulation.", "Offering only a phone number."],
    debrief: "Triage is about risk, not order of arrival. A stated intent, a past overdose, dropping out of care and alcohol together put him at high, immediate risk. The response is simple and urgent: someone stays with him, the psychiatrist sees him now. Labelling it as 'pressure to jump the queue' is a common and dangerous error.",
  }),

  rich("wy-c036", {
    setting: "You are a psychology trainee on the night line of a postnatal support service.",
    present: "Pooja, 24, on the phone. Her six-week-old son is in her arms. Her husband is asleep in the next room.",
    history: "She has been calling the service for two weeks for low mood and exhaustion. The baby has colic and cries for hours every evening. She has slept about three hours a night for a week.",
    collateral: "Her last call note says her mother-in-law tells her she 'cannot even calm a baby'.",
    observed: "It is 3 am. You can hear the baby screaming. Her voice is flat and shaking. She has called from the bedroom.",
    culture: "She is expected to manage the baby alone at night so that her husband can sleep before work.",
    beats: [
      {
        says: "“The baby won't stop crying. I'm going to throw him.”",
        hints: [
          "Think about whose safety comes first in the next minute.",
          "The baby is in danger right now. The first step is to separate mother and baby safely, then help her.",
          "The best choice asks her to put the baby down safely and step away.",
        ],
        choices: [
          ["b", "Ask her calmly to put the baby down in the cot and step out of the room, while on the line", "The baby is safe. She cries with relief, and you then help her wake her husband.", "Separating parent and baby makes the baby safe in seconds, and staying on the line supports her."],
          ["h", "Tell her to try harder to calm him by rocking him and walking him up and down", "She is still holding a baby she has said she might throw.", "Asking her to keep holding him keeps the baby in danger."],
          ["p", "Tell her to give the baby to her husband and go to sleep, and to call you again tomorrow", "She does, but no one checks on her mood or safety tonight.", "Better than nothing, but she may need help tonight, and the risk is only paused until she is alone again."],
          ["p", "Ask her to describe exactly why she thinks the baby is crying and what she has tried so far", "The crying gets louder while she talks.", "Gathering detail now keeps the baby in danger. Safety first."],
          ["a", "Ask her to wake her husband now and hand him the baby, while you stay on the phone with her", "Her husband takes the baby; she breaks down and talks to you.", "This also separates them, but putting the baby down in the cot is faster and does not depend on waking someone."],
        ],
      },
    ],
    concept: "Immediate safety of an infant",
    point: "When a parent says they may harm a baby, first make the baby safe (put down, step away), then support the parent and arrange help.",
    errors: ["Telling the parent to cope.", "Delaying with questions.", "Ending the call without a plan."],
    debrief: "In the first minute, one thing matters: the baby out of her arms, in a safe place. Then she can be helped. After that, the call needs a plan: her husband woken, her mood and thoughts of harm to herself and the baby asked about, and a same-day review with the perinatal or psychiatry team. Exhaustion, colic and criticism are understandable reasons, but the risk is real.",
  }),

  rich("wy-e057", {
    setting: "You are a psychology trainee in a memory clinic in Ahmedabad during a May heatwave.",
    present: "Mrs Patel, 85, in a wheelchair, and her daughter, who lives with her.",
    history: "She has Alzheimer's disease, diagnosed three years ago, with slow decline. Over three days she has become much more confused and sleepy. The temperature has been above 44 degrees all week and the power has been cutting out.",
    collateral: "Her daughter says, “She refuses water because she does not want to go to the toilet so often. Her urine is dark.”",
    observed: "She is drowsy, her lips are cracked, her mouth looks dry, and she cannot tell you where she is, which she could a month ago.",
    culture: "Her daughter is the only carer, and older relatives say confusion is 'just old age'.",
    beats: [
      {
        says: "Her daughter asks, “Is her dementia getting worse? Should the doctor raise her tablets?”",
        hints: [
          "Think about sudden change in an older person and what the heat might do.",
          "Fast worsening over days is not how dementia usually changes; dehydration is a common, treatable cause.",
          "The best choice gets a medical review for fluids and blood tests today.",
        ],
        choices: [
          ["b", "Explain that sudden change usually has a body cause, and arrange a medical review today", "She is dehydrated with kidney strain, and improves with fluids.", "Dementia changes slowly. A change over days points to delirium, here likely from the heat and too little water."],
          ["h", "Suggest the doctor raises her dementia medicine to slow the faster decline", "She stays confused and her kidneys worsen.", "The new confusion came from the heat. More medicine treats the wrong problem."],
          ["h", "Say it is probably just her dementia progressing, as happens at her age", "She grows weaker each day at home.", "Calling it dementia under-calls a treatable medical emergency."],
          ["p", "Tell the daughter to give her more water and see how she is in a week at the next clinic", "She drinks a little; three days later she is admitted.", "Fluids help, but she may need treatment and a kidney check now. A week is far too long."],
          ["a", "Ask the clinic doctor to see her before she leaves, and give the daughter oral fluids to start", "The doctor sends her for tests and a drip.", "Starting fluids and getting a doctor is right; make sure the reason, sudden change, is said clearly."],
        ],
      },
    ],
    concept: "Sudden confusion is medical until proven otherwise",
    point: "Dementia changes slowly. A sudden worsening points to delirium from causes such as dehydration, infection or medicines.",
    errors: ["Blaming the dementia.", "Asking for more dementia medicine.", "Waiting a week."],
    debrief: "The tempo is the clue: three years of slow decline, then a sharp drop over three days in a heatwave, with dark urine and a dry mouth. That is delirium from dehydration until proven otherwise. Older people feel thirst less and may avoid fluids to avoid the toilet. A same-day medical review with blood tests is needed. Later, a heat plan for the home helps prevent it happening again.",
  }),

  rich("wy-r023", {
    setting: "You are a psychology trainee in a women's health clinic in Jaipur.",
    present: "Sunita, 30, alone with you. Her two children, aged 5 and 8, are in the waiting area with a clinic helper.",
    history: "She came for headaches and poor sleep for six months. Her husband drinks most evenings since losing his job a year ago.",
    collateral: "The nurse who took her blood pressure noticed finger-shaped bruises on her upper arms.",
    observed: "You see the bruises when she adjusts her dupatta. She speaks softly, looks at the door often, and says her husband will pick her up in an hour.",
    culture: "Her family has told her that a wife should 'adjust', and leaving would bring shame on her parents.",
    beats: [
      {
        says: "“He only hits me when he's drunk. It's my fault for arguing.”",
        hints: [
          "Think about her safety today, and how to keep her talking to you.",
          "Blame belongs to the abuser. Asking about immediate danger matters most; pushing her to leave can shut her down.",
          "The best choice says it is not her fault and asks if she is safe tonight.",
        ],
        choices: [
          ["b", "“It is not your fault. Are you and the children safe tonight?”", "She says he choked her last week. You plan safety together and give her the 181 helpline.", "Naming it is not her fault keeps her talking, and the safety question finds the choking, a strong warning of serious harm."],
          ["h", "“You should leave him and go to your parents straight away today.”", "She shuts down and leaves before he arrives.", "Leaving is often the most dangerous time, and the choice is hers. Advice before assessment pushes her away."],
          ["h", "“Try not to argue with him when he has been drinking.”", "She nods, feeling she was right to blame herself.", "This agrees that it is her fault. Victim-blaming keeps her trapped."],
          ["p", "“That sounds hard. Shall we focus on your headaches for now?”", "She looks relieved and says no more about it.", "Gentle, but it moves away from her safety, which is the most important thing today."],
          ["a", "“Nobody deserves to be hit. Can you tell me more about what happens at home?”", "She describes the pattern, but time runs short before you ask about tonight.", "A good, validating start, but the question about immediate danger must come in this visit."],
        ],
      },
    ],
    concept: "Safety assessment in domestic violence",
    point: "Name that it is not her fault, ask about immediate danger (especially choking, weapons, threats to kill), plan safety with her, and share the 181 helpline.",
    errors: ["Victim-blaming.", "Telling her to leave before assessing.", "Avoiding the topic."],
    debrief: "The first sentence decides whether she keeps talking: it is not her fault. The next decides what to do: is she safe tonight? Choking or strangulation is one of the strongest warnings of serious or fatal harm and changes the urgency. Her husband is coming in an hour, so the plan must be practical and discreet: helpline numbers she can hide, a safe place, and the option of a protection officer under the domestic violence law. The children's safety is part of it too.",
  }),

  rich("wy-a006", {
    setting: "You are a psychology trainee writing the mental state examination after an interview in a Kanpur OPD.",
    present: "You and your supervisor, after Mr Lal has left with his son.",
    history: "Mr Lal, 55, a retired clerk, was seen for low mood for eight months since his wife died. He spoke about his son's coming wedding and about his late wife.",
    collateral: "His son said, “Papa used to laugh a lot. Now even at the wedding shopping his face does not change.”",
    observed: "He spoke in a flat voice and rarely smiled. His face did not change when he talked about the wedding or about his wife. He said his mood was 'theek hai' (fine).",
    culture: "Many older men describe their mood as 'fine' even when low, and grief is often kept private.",
    beats: [
      {
        says: "Your supervisor asks, “What will you write for affect?”",
        hints: [
          "Think about the difference between mood and affect.",
          "Affect is what you observe: its range, reactivity and fit with what is said. Describe before you label.",
          "The best choice describes the range and reactivity you saw.",
        ],
        choices: [
          ["b", "'Affect: restricted, flat in tone, not changing with happy or sad topics.'", "The next clinician can picture him clearly.", "Affect is described by its range and reactivity. Describing what you saw is accurate and useful."],
          ["a", "'Affect: depressed, and it did not seem to change much as we talked.'", "It hints at reactivity but mixes in a mood word.", "'Depressed' describes mood. Use range and reactivity words for affect."],
          ["h", "'Affect: normal, since he himself said his mood was fine when he was asked.'", "The flat affect is missed in the record.", "This is inaccurate and could hide depression. His words do not change what you observed."],
          ["p", "'Affect: blunted, which is likely to be due to schizophrenia.'", "A diagnosis appears in the MSE.", "A diagnosis does not belong in the affect line, and here it is probably wrong. Describe what you saw."],
          ["p", "'Affect: euthymic, cooperative and pleasant throughout the interview.'", "The record says the opposite of what you saw.", "'Euthymic' means normal mood. 'Cooperative' is behaviour. Neither describes his flat, unchanging affect."],
        ],
      },
    ],
    concept: "Describing affect",
    point: "Describe affect by what you see: range (full, restricted, flat), reactivity, and whether it fits what the person says. Mood is what they tell you.",
    errors: ["Writing mood words for affect.", "Labelling instead of describing.", "Putting a diagnosis in the MSE."],
    debrief: "Mood is what he says: 'theek hai'. Affect is what you see: flat, restricted, not changing with happy or sad topics. The gap between the two is a finding in itself and points to depression, possibly prolonged grief. Write both, in their own lines. Labels and diagnoses belong in the formulation, not in the description.",
  }),

  rich("wy-l037", {
    setting: "You are a psychology trainee working with the newborn intensive care unit (NICU) in a Chennai hospital.",
    present: "Revathi, 27, at her baby's cot side. A NICU nurse is nearby. Her husband visits in the evenings.",
    history: "Her son was born at 29 weeks after sudden bleeding in pregnancy. He has been in the NICU for three weeks and is slowly improving. This is her first baby after two miscarriages.",
    collateral: "The nurses say she cries at the cot side for hours, hardly eats, and has not let her husband take her home to rest.",
    observed: "She looks pale and exhausted, avoids touching the baby, and keeps saying sorry to him. She says she cannot sleep even at home.",
    culture: "Her mother-in-law has said that the early birth happened because Revathi worked too long in pregnancy.",
    beats: [
      {
        says: "“It's my fault he came early. I can't stop crying.”",
        hints: [
          "Think about the mother's own mental health, not only her baby's.",
          "NICU parents have high rates of depression and anxiety. Screening and support find what needs help.",
          "The best choice screens her for depression and anxiety and offers support.",
        ],
        choices: [
          ["b", "Screen her for depression and anxiety, ask about thoughts of self-harm, and offer support", "She has postnatal depression and gets help; her mood improves.", "NICU mothers are at high risk. Screening, asking about harm and offering support find what needs treating."],
          ["p", "Tell her this is normal for NICU mothers and that it will pass once the baby goes home", "Her depression goes unnoticed for months.", "Distress is common, but calling it normal skips the assessment she needs."],
          ["h", "Tell her she must be strong for her baby now, because he needs her more than ever", "She hides her distress from everyone.", "Telling her to be strong silences her and adds guilt."],
          ["a", "Ask the nurses to involve her more in her son's daily care, and come back to see her tomorrow", "She bonds a little more, but her own mood is not yet assessed.", "Involvement helps bonding, but her own mood and safety need assessing today."],
          ["p", "Reassure her it was not her fault, since bleeding in pregnancy cannot be prevented", "She stops talking about it, but the crying and sleeplessness go on.", "Gentle reassurance helps, but on its own it closes the topic without finding out how unwell she is."],
        ],
      },
    ],
    concept: "Parental mental health in the NICU",
    point: "Mothers and fathers of babies in intensive care are at high risk of depression, anxiety and trauma symptoms. Screen and support them.",
    errors: ["Calling distress normal.", "Telling parents to be strong.", "Focusing only on the baby."],
    debrief: "Revathi carries a lot: two miscarriages, a frightening early birth, three weeks of NICU, blame from her mother-in-law, and no sleep. Self-blame, not eating and avoiding touching the baby suggest postnatal depression, possibly with trauma symptoms. A screen and a direct question about self-harm are needed today. Helping her and her husband care for the baby, and gently addressing the blame, come alongside.",
  }),

  rich("wy-l024", {
    setting: "You are a psychology trainee working with the neurology team in a Pune hospital.",
    present: "Kavya, 23, and her mother, in the psychology room after the neurology clinic.",
    history: "She has had 'fits' for a year, up to five a week, and has been on two epilepsy medicines without benefit. Video-EEG last week recorded three typical attacks with no epileptic activity. The neurologist diagnosed functional (non-epileptic) seizures.",
    collateral: "The neurologist told her, 'It is not epilepsy, it is psychological,' and referred her to you. Her mother says, “The doctor thinks she is acting.”",
    observed: "She arrives angry and tearful, holding the discharge summary. She has stopped college because of the attacks.",
    culture: "In her family, 'psychological' is heard as 'mad' or 'pretending'.",
    beats: [
      {
        says: "“They think I'm making it up.”",
        hints: [
          "Think about how the diagnosis was heard, and what helps people accept it.",
          "Functional seizures are real and not deliberate. A clear, shared explanation with the neurologist improves outcome.",
          "The best choice explains it as real and treatable and plans care with the neurologist.",
        ],
        choices: [
          ["b", "Explain her seizures are real, not on purpose, and can improve, and plan with the neurologist", "She feels believed, starts therapy, and the attacks reduce.", "A clear, positive explanation shared by neurology and psychology is the first step of treatment."],
          ["h", "Tell her it is all psychological and she can control the seizures if she really tries", "She feels blamed and the attacks continue.", "This is dismissive and untrue. Functional seizures are not under voluntary control."],
          ["h", "Agree that some of it may be put on, but say that therapy could still help her a great deal anyway", "She feels called a liar and leaves care.", "Implying faking destroys trust and is wrong."],
          ["p", "Tell her you will need to see one of her seizures yourself before you can start to help her", "She waits for an attack that comes days later.", "The diagnosis is made. Waiting delays treatment."],
          ["a", "Listen to how she heard the diagnosis, then explain it is real, and ask her mother to join in", "She calms, and her mother starts to understand.", "A good start; also plan with the neurologist so that the message from both teams is the same."],
        ],
      },
    ],
    concept: "Explaining functional seizures",
    point: "Functional seizures are real, common and not deliberate. A clear, positive explanation shared by neurology and psychology is the first step of treatment.",
    errors: ["Saying 'it's all in your head'.", "Implying faking.", "Delaying therapy."],
    debrief: "How the diagnosis is explained shapes whether it can be treated. 'Psychological' was heard as 'fake'. The repair is a clear message: the seizures are real, not deliberate, common, and they can get better with therapy. Both teams should give the same message. The epilepsy medicines that are not helping are the neurologist's to review, and that is worth raising. Ask too about past trauma and current stress, and about mood and self-harm, gently, over time.",
  }),

  rich("wy-e013", {
    setting: "You are a psychology trainee running a session in a hospital outpatient block. The diabetes clinic is on the same floor.",
    present: "Mr Desai, 60, a retired teacher, alone with you.",
    history: "He has type 2 diabetes and takes insulin twice a day. He is being seen for anxiety and panic attacks. He took his morning insulin but skipped lunch to make the appointment.",
    collateral: "His file notes two low sugar episodes last year that needed a hospital visit.",
    observed: "Twenty minutes in, he starts sweating, his hands shake, and he loses track of what he is saying. He is pale and slightly slurred, but can still answer simple questions.",
    culture: "He is proud of managing his diabetes himself and dislikes making a fuss.",
    beats: [
      {
        says: "“I feel strange. I think it's one of my panic attacks.”",
        hints: [
          "Think about whether this could be a medical emergency.",
          "A diabetic on insulin who skipped a meal, now sweaty, shaky and confused, may have low blood sugar. It can look like panic.",
          "The best choice gives sugar if he can swallow and calls for medical help.",
        ],
        choices: [
          ["b", "Give him something sugary to drink if he can swallow safely, and call for medical help", "He improves within minutes, and the doctor checks his sugar.", "Low blood sugar can look like panic. Fast sugar by mouth, if he can swallow, treats it while help comes."],
          ["h", "Treat it as a panic attack and coach him through slow breathing until it passes", "He becomes more confused and then has a fit.", "Low sugar can quickly lead to fits or unconsciousness. Breathing does not raise it."],
          ["h", "Ask him to lie down quietly on the couch and rest, to see whether it settles", "He becomes harder to wake.", "Delay is dangerous if his sugar keeps falling."],
          ["a", "Ask him to check his sugar on his meter now, and give him sugar straight away if it is low", "His reading is very low; he has juice and recovers.", "Checking is good if it is quick, but he is already confused, so give sugar first if in doubt and call help."],
          ["p", "Call his wife to come and take him home so that he can eat his lunch there", "He collapses before she arrives.", "Low sugar needs treating now, not after a journey home."],
        ],
      },
    ],
    concept: "Low blood sugar can mimic panic",
    point: "In anyone with diabetes, sudden sweating, shaking and confusion may be low blood sugar. Give sugar if they can swallow and get medical help.",
    errors: ["Assuming it is panic.", "Waiting for it to pass.", "Delaying sugar to measure first when confused."],
    debrief: "The patient's own explanation, 'panic', fits his history, which is what makes this a trap. Insulin plus a skipped meal plus sweating, shaking and confusion is low blood sugar until proven otherwise. Giving sugar by mouth to someone who can swallow is safe even if it turns out to be panic; missing low sugar is not. Afterwards, plan with him to eat before sessions.",
  }),

  rich("wy-l027", {
    setting: "You are a psychology trainee taking referrals from an IVF clinic in Mumbai.",
    present: "Rina, 34, a school teacher, and Amit, 36, an accountant, together in the counselling room.",
    history: "They have had three failed IVF cycles in two years and have spent most of their savings. The clinic has offered one more cycle in two months. Rina had a miscarriage at eight weeks before starting IVF.",
    collateral: "Amit says quietly, “My mother has started saying Rina is unlucky. I don't know what to say to her.”",
    observed: "Rina is tearful but composed; Amit looks at the floor. Both say they are sleeping poorly. Neither has any history of mental illness.",
    culture: "Childlessness carries strong stigma for women in many Indian families, and blame often falls on the wife.",
    beats: [
      {
        says: "Rina says, “Every time, it's like losing a baby. And everyone says just relax.”",
        hints: [
          "Think about grief and stress that is not a mental illness but still needs support.",
          "Failed IVF cycles bring real grief, and 'just relax' adds blame.",
          "The best choice supports their grief and stress and works with the clinic on timing.",
        ],
        choices: [
          ["b", "Name each failed cycle as a real loss, offer support for grief and stress, and talk to the clinic", "They feel supported and less alone as they decide about the next cycle.", "Each failed cycle can feel like a loss. Naming it, supporting both, and working with the clinic helps them decide."],
          ["p", "Tell them to stay positive and calm, since stress might lower the success rate of the next cycle", "Rina feels blamed for her stress.", "This adds pressure and blame, and the link between stress and IVF failure is not a reason to tell people to relax."],
          ["h", "Say you only see people with a mental illness, so they do not need psychological help", "They struggle alone.", "Distress deserves support even without a diagnosis."],
          ["p", "Advise them to stop trying, since the treatment is clearly causing them so much pain", "They feel judged and do not return.", "That decision is theirs. Support them to make it, rather than making it for them."],
          ["a", "Offer Rina individual sessions for her grief, and suggest Amit speaks to his mother himself about it", "Rina feels supported; Amit feels left out.", "Support helps, but both partners grieve, and the clinic's timing matters to them too."],
        ],
      },
    ],
    concept: "Grief in infertility",
    point: "Each failed fertility treatment can feel like a loss. Support the grief, avoid blame, and work with the fertility team.",
    errors: ["'Stay positive' messages.", "Turning away distress without a diagnosis.", "Deciding for the couple."],
    debrief: "Infertility grief is often invisible: there is no funeral, no ritual, and the losses repeat. 'Just relax' places the blame on the woman. The work is to name each loss, support both partners (men grieve too, often quietly), help them face the family blame together, and help them decide about the next cycle in their own time. Keep an eye on mood: repeated loss can lead to depression, and asking about it is part of care.",
  }),

  rich("wy-g006", {
    setting: "You are a psychology trainee doing play therapy in a child guidance clinic in Bhopal.",
    present: "Ishaan, 7, at the door of the playroom. His mother waits outside.",
    history: "He has separation anxiety and has seen you for ten sessions. At first he cried at the door and would not let go of his mother. For three weeks he has walked in on his own.",
    collateral: "His mother says, “He drew this at home last night. He would not let me see it.”",
    observed: "He arrives holding a folded piece of paper, smiling shyly, and holds it out to you before sitting down.",
    culture: "Children are often taught that giving to elders is respectful; a refusal can feel like a rejection.",
    beats: [
      {
        says: "He gives you a crayon drawing of the two of you in the playroom.",
        hints: [
          "Think about what the gift means to a child in therapy.",
          "A child's drawing is part of the therapy, not a boundary problem. How you receive it tells him how you see him.",
          "The best choice thanks him, talks about the drawing and keeps it.",
        ],
        choices: [
          ["b", "Thank him, talk about the drawing together, and keep it in his folder at the clinic", "He says it shows the room where he feels brave.", "A child's drawing is part of the relationship and the work. Receiving it warmly and talking about it helps him."],
          ["p", "Thank him quickly and put it away in a drawer so that the session can start on time", "He watches it disappear and goes quiet.", "Rushing past it misses its meaning."],
          ["h", "Tell him kindly that therapists are not allowed to keep presents from children", "He looks crushed and stops drawing in sessions.", "Refusing a child's drawing is needless and hurtful."],
          ["p", "Ask him to give it to his mother instead, since she would love to have it at home", "He looks unsure and puts it in his pocket.", "He made it for you. Redirecting it can feel like a rejection."],
          ["a", "Thank him warmly, pin it on the playroom wall, and start today's planned play activity", "He is pleased, though you do not hear what it means to him.", "Warm and fine, but talking about the drawing would bring its meaning into the work."],
        ],
      },
    ],
    concept: "Children's gifts in therapy",
    point: "Drawings and small handmade gifts from children are part of the relationship. Receive them warmly and use them in the work.",
    errors: ["Refusing a child's gift.", "Rushing past it.", "Treating it as a boundary problem."],
    debrief: "For a child who once could not let go of his mother at the door, a drawing of 'the room where I feel brave' is a sign of progress. Receiving it warmly and talking about it uses it in the therapy. Rules about gifts are about value and expectation; a crayon drawing carries neither. Keeping it safely, in his folder or on the wall, shows him it matters.",
  }),

  rich("wy-g030", {
    setting: "You are a counselling psychologist in a city clinic in Hyderabad.",
    present: "Farhan, 36, an engineer, alone with you for his first session.",
    history: "He has had anxiety for a year, worse since a communal incident near his office. Last year a doctor made remarks about his religion during a visit, and he did not go back.",
    collateral: "His referral letter from his GP says, “Anxious, reluctant to engage, previous bad experience.”",
    observed: "He keeps looking at a small Ganesh idol on your shelf. He sits forward, ready to leave, and answers briefly.",
    culture: "Experiences of discrimination are real for many minority clients and shape trust in services.",
    beats: [
      {
        says: "“Are you Hindu? Will you judge me for being Muslim?”",
        hints: [
          "Think about what his question is really about.",
          "Behind the question is a fear of being judged. Your answer can be short; hearing his fear matters more.",
          "The best choice answers briefly if you wish, says you will not judge, and explores his worry.",
        ],
        choices: [
          ["b", "Answer briefly if you wish, say clearly that you will not judge him, and ask about his worry", "He talks about the doctor last year and feels heard.", "The question is about safety. A brief answer, a clear reassurance and real interest in his fear build trust."],
          ["h", "Talk at length about your own religious views, so that he knows you are open-minded", "He feels pressured and uneasy.", "Your beliefs become the topic of his therapy."],
          ["p", "Say firmly that religion is never discussed in therapy, so it will not come up here", "He feels his worry is dismissed.", "Faith and discrimination can be part of a client's life and therapy."],
          ["a", "Answer honestly, and offer to refer him to a Muslim therapist if he would feel more comfortable", "He says no, but feels a little pushed away.", "A respectful offer, but making it before exploring his fear can feel like rejection."],
          ["p", "Remove the idol from the shelf straight away and apologise to him for having it there", "He feels awkward that you have changed your room for him.", "The idol is not the issue. His fear of judgement is, and that needs to be heard."],
        ],
      },
    ],
    concept: "Self-disclosure and difference",
    point: "When a client asks about your identity, the question is usually about safety. Answer briefly if you choose, reassure, and explore their worry.",
    errors: ["Lengthy self-disclosure.", "Shutting the topic down.", "Referring on before exploring."],
    debrief: "Farhan's question is not really about your religion; it is about whether he is safe here. A short answer (if you choose), a clear 'I will not judge you', and a real question about his worry turn a tense moment into the start of trust. His past experience of discrimination and the communal incident may be part of his anxiety and should be explored as he is ready.",
  }),

  rich("wy-e048", {
    setting: "You are a psychology trainee answering a crisis call at a university counselling service.",
    present: "The hostel warden, on the phone, standing in a student's room with her friend.",
    history: "Rhea, 28, a PhD scholar, has been seen twice at the service for low mood. Her thesis submission was rejected yesterday. Her friend found her an hour ago.",
    collateral: "The warden says there is an empty strip of ten sleeping tablets and a half-empty bottle of rum. Her friend says Rhea texted 'sorry for everything' at 9 pm.",
    observed: "The warden says she is very drowsy, mumbles when shaken, and is breathing slowly and noisily.",
    culture: "The warden is worried about the hostel's name and about calling an ambulance to a women's hostel at night.",
    beats: [
      {
        says: "The warden asks, “Should we just let her sleep it off?”",
        hints: [
          "Think about the danger of mixing sedatives and alcohol.",
          "Sleeping tablets plus alcohol can stop breathing. Slow, noisy breathing means this is an emergency now.",
          "The best choice calls an ambulance and keeps her on her side.",
        ],
        choices: [
          ["b", "Call an ambulance now, put her on her side, and keep someone with her until help arrives", "She is treated in time.", "Combined sedatives and alcohol can stop breathing. An ambulance and the recovery position are what save her."],
          ["h", "Let her sleep it off in her room, and ask the friend to check on her in the morning", "Her breathing stops in the night.", "Letting her sleep under-calls a life-threatening overdose."],
          ["h", "Wake her every hour through the night and call a doctor to see her first thing in the morning", "Her breathing slows further overnight.", "This needs emergency care, not home checks."],
          ["p", "Make her drink strong coffee and walk her up and down the corridor to keep her awake", "She falls and hits her head.", "Coffee and walking do not reverse an overdose and can cause falls."],
          ["a", "Ask the warden to drive her to the nearest hospital emergency at once, with the strip and the bottle", "She reaches the emergency in time, though she vomits on the way.", "Getting her to hospital is right, but an ambulance is safer: she can be laid on her side and her airway watched."],
        ],
      },
    ],
    concept: "Combined sedative overdose",
    point: "Sedatives with alcohol can stop breathing. Drowsiness and slow breathing need an ambulance; place the person on their side meanwhile.",
    errors: ["Letting them sleep it off.", "Hourly checks at home.", "Home remedies like coffee."],
    debrief: "This is a suicide attempt, and a medical emergency first. Sedatives and alcohol add together to slow breathing, and noisy breathing suggests her airway is at risk. Call 112 or an ambulance, put her on her side, keep the tablet strip and bottle for the doctors, and keep someone with her. The warden's worry about the hostel's name must not delay care. Once she is safe, a full risk assessment and follow-up are needed.",
  }),

  rich("wy-g021", {
    setting: "You are a counselling psychologist who makes short educational reels for your practice in Bengaluru.",
    present: "You, at your desk, reading a message from a client on your work phone.",
    history: "Your reel about childhood trauma has a lakh views. It was based on a client's story with her name and city changed. That client, Meghna, 29, has seen you for a year.",
    collateral: "Meghna writes that her cousin forwarded the reel to the family WhatsApp group, and her aunt has called her mother.",
    observed: "The reel includes the age she was when it began, her father's job and a detail about the house she grew up in.",
    culture: "In her family, abuse is not spoken of, and being 'found out' brings shame on the whole family.",
    beats: [
      {
        says: "Meghna writes, “That's my story. My cousin sent it to me.”",
        hints: [
          "Think about what has happened to her trust and her privacy.",
          "Changing a name does not hide a story. Owning the mistake quickly limits the harm.",
          "The best choice apologises, takes the reel down and works on repairing trust.",
        ],
        choices: [
          ["b", "Apologise, take the reel down at once, and discuss with her how to repair the trust", "She is shaken but stays in therapy.", "Owning the mistake quickly limits harm. The reel must come down, and the repair is part of the work."],
          ["p", "Tell her it was really a mix of many clients' stories, so it is not only about her", "She still sees her details and feels unsafe.", "Arguing about facts does not repair the hurt, and here it is not true."],
          ["h", "Leave the reel up, since you changed her name and city and broke no rule", "Her family hears about the abuse.", "Changing a name is not enough when other details identify her."],
          ["p", "Edit the reel to change more of the details, and keep it up for your followers", "The original is already being forwarded.", "Once recognised, the story needs to come down, not be edited."],
          ["a", "Take the reel down at once, and ask her to come in so you can talk about what happened", "She comes, angry, and you apologise in the session.", "Taking it down is the key step; a clear apology now, in writing, would help her straight away."],
        ],
      },
      {
        says: "The reel is down. You still want to make content.",
        context: "She has come back for her next session.",
        hints: [
          "Think about what content carries no risk to any client.",
          "Any real client story, however changed, risks being recognised; consent from current clients is rarely truly free.",
          "The best choice uses general knowledge and invented examples only.",
        ],
        choices: [
          ["b", "Make content only from general knowledge and clearly invented examples", "Your videos still teach well, with no client at risk.", "Invented examples and general knowledge carry no risk of recognition and still help people."],
          ["h", "Keep using client stories in your reels, but change far more of the details this time", "Another client recognises herself.", "Any real story risks recognition, however much it is changed."],
          ["p", "Keep using client stories, but ask each client for written consent before you post", "Some agree because they fear saying no to their therapist.", "Consent from a current client is rarely truly free."],
          ["a", "Stop making content altogether, to make sure nothing like this can happen again", "Safe, but you lose a useful way to reach people.", "Not needed. General content can still help people safely."],
        ],
      },
    ],
    concept: "Confidentiality on social media",
    point: "Client stories, even disguised, can be recognised. Use general knowledge and invented examples, and repair quickly if harm happens.",
    errors: ["Thinking a changed name is enough.", "Arguing with the client.", "Relying on consent from current clients."],
    debrief: "Identity is not just a name. An age, a parent's job and a detail about a house were enough for a cousin to recognise her. The harm here is serious: her family now knows something she never chose to tell them. The repair is fast and honest: take it down, apologise, and help her with the family fallout in therapy. For the future, invented examples are the safe rule.",
  }),

  rich("wy-e054", {
    setting: "You are a psychology trainee on an acute psychiatry ward on a night shift.",
    present: "Arjun, 28, asleep on his bed, one staff nurse for twelve patients, and you.",
    history: "He was admitted yesterday with mania. At 10 pm he was very agitated, and after other steps failed, the doctor gave an emergency sedative injection. It is now 11 pm.",
    collateral: "The day staff wrote that he had not eaten or drunk much all day.",
    observed: "He is deeply asleep and snoring loudly. His face looks a little dusky. No observations have been written since the injection.",
    culture: "Night shifts are short-staffed, and a sleeping patient is often seen as a settled one.",
    beats: [
      {
        says: "A nurse says, “He's calm now. We can leave him till morning.”",
        hints: [
          "Think about the risks after an emergency sedative injection.",
          "Sedated patients can have slowed breathing, falling blood pressure or reactions. Regular checks catch them early.",
          "The best choice checks breathing, pulse, blood pressure and alertness regularly.",
        ],
        choices: [
          ["b", "Ask that his breathing, pulse, blood pressure and alertness are checked regularly, as set out", "Monitoring picks up a drop in oxygen early, and he is treated.", "After an emergency sedative injection, regular recorded checks catch breathing and heart problems early."],
          ["h", "Agree to leave him to sleep, since he is calm now and the ward is short-staffed", "His breathing slows in the night unnoticed.", "Sedated patients can stop breathing or develop reactions. Sleep is not safety."],
          ["h", "Check on him in the morning when he wakes up, and record in his file how he is then", "His oxygen drops in the night unnoticed.", "Waiting until morning skips the monitoring that keeps him safe."],
          ["p", "Look in on him once before your shift ends, to make sure he is still sleeping", "One look misses a falling oxygen level.", "One look is not monitoring. The checks need to be regular and recorded."],
          ["a", "Tell the duty doctor that he is snoring loudly and looks dusky, and ask what checks are needed", "The doctor comes, checks his oxygen and sets up monitoring.", "Telling the doctor is right, and his colour makes it urgent; also ask for the protocol checks to start now."],
        ],
      },
    ],
    concept: "Monitoring after rapid tranquillisation",
    point: "After an emergency sedative injection, breathing, pulse, blood pressure and alertness must be checked regularly until the person is fully awake.",
    errors: ["Treating sleep as safety.", "Waiting until morning.", "Unrecorded one-off checks."],
    debrief: "Loud snoring and a dusky face after a sedative injection are warning signs that his airway or breathing may be affected. Dehydration from a day without drinking adds risk. Monitoring after rapid tranquillisation is not optional: breathing, oxygen, pulse, blood pressure and alertness, recorded regularly. A trainee can and should speak up when this has not started.",
  }),
];
