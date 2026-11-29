import type { Scenario } from "../scenarios";
import { rich } from "./make";

/** Deep cases, batch E: the rest of the played cases (treatment, assessment, liaison and crisis). */
export const RICH_E: Scenario[] = [
  rich("sc-mania-1", {
    setting: "You are a psychology trainee in a psychiatry OPD in Pune, with the consultant in the next room.",
    present: "Neha, 26, a graphic designer, and her elder sister, who brought her.",
    history: "She had a long depression last year that lasted five months. A month ago her family doctor started an antidepressant for low mood. For the last four days she has barely slept.",
    collateral: "Her sister says, “She spent two lakh rupees this week on a new laptop, a camera and flights. She talks all night on the phone.”",
    observed: "She talks fast and loudly, jumps between ideas, laughs at her own jokes, and cannot stay seated. She is dressed brightly and wears heavy make-up.",
    culture: "Her family thinks she is finally 'out of her sadness' and is pleased she is so active.",
    beats: [
      {
        says: "“I haven't slept in four days and I've never felt better! I'm launching three companies.”",
        hints: [
          "Think about what pattern this could be, and what you still need to ask.",
          "Little sleep without tiredness, big plans and spending, after a past depression, can be mania. The history fills in the picture.",
          "The best choice asks about sleep, spending, risky decisions and past moods.",
        ],
        choices: [
          ["b", "Ask about her sleep, spending, risky decisions and past depressions, and hear her sister", "Her sister confirms the spending and last year's depression. Mania is likely.", "Mania is a pattern across sleep, energy, spending and risk. Asking about each, and about past moods, shows it."],
          ["h", "“That's amazing, you're so motivated! Tell me about the companies.”", "She talks for twenty minutes and leaves feeling validated.", "Praising the grandiosity reinforces it and misses a probable manic episode."],
          ["p", "Give her a sleep hygiene sheet and suggest she cuts down on screens at night", "She takes it and laughs.", "Sleep matters, but this needs a psychiatric review, not a handout."],
          ["a", "Ask her to rate her mood on a scale of one to ten, and note her very fast speech", "She says ten out of ten; you note it and ask her sister more.", "Useful to note, but it does not yet cover spending, risk or her past depression."],
          ["p", "Tell her family that she is clearly better now and that the depression has finally lifted", "They relax, and her spending continues.", "This misreads a dangerous high as recovery."],
        ],
      },
      {
        says: "“My family doctor gave me an antidepressant last month for low mood.”",
        hints: [
          "Think about whether the medicine could be part of this.",
          "An antidepressant on its own can sometimes tip a person with a bipolar pattern into mania. That needs the psychiatrist today.",
          "The best choice tells the psychiatrist urgently, without telling her to change anything herself.",
        ],
        choices: [
          ["b", "Tell the psychiatrist now that she is on an antidepressant alone and may be manic", "The psychiatrist sees her the same day and changes the plan.", "An antidepressant alone may have triggered mania. Medicine decisions are the psychiatrist's, so this goes to them urgently."],
          ["h", "Tell her to stop the antidepressant from today, since it may be causing this", "She stops suddenly and feels worse.", "Medicine changes are the prescriber's job. Stopping suddenly can cause other problems."],
          ["p", "Note the antidepressant in your history and move on to her family history", "The note is there, but no one acts on it today.", "It is documented, but a key safety issue was not escalated."],
          ["p", "Ask her to bring the tablet strip next time, and tell the psychiatrist after the clinic ends", "The psychiatrist sees the note at 5 pm and calls her back.", "Bringing the strip helps, but a possible manic switch is for the psychiatrist today, not after the clinic."],
        ],
      },
    ],
    concept: "Mania and the antidepressant switch",
    point: "Little need for sleep, big plans and spending after a past depression suggest mania. An antidepressant alone can trigger it in some people. Tell the psychiatrist the same day; never advise changing medicine yourself.",
    errors: ["Admiring the energy.", "Treating it as a sleep problem.", "Telling the patient to stop a medicine."],
    debrief: "Two facts change everything: a past depression and an antidepressant started a month ago. Together with four nights without sleep, big plans and huge spending, they point to a manic switch, which can happen when someone with an unrecognised bipolar pattern is given an antidepressant alone. Your job is to gather the pattern well, include the family's view, and get the psychiatrist to see her today. Spending and risky decisions are part of the risk assessment too.",
  }),

  rich("sc-ocd-1", {
    setting: "You are a psychology trainee in a hospital OPD in Mumbai, doing CBT for OCD under supervision.",
    present: "Sana, 30, a school teacher, alone with you for her fourth session.",
    history: "She has had contamination fears for three years. She washes her hands about forty times a day and asks her husband many times a day whether things are clean. You agreed an exposure plan last week.",
    collateral: "Her husband told the team, “I tell her it's clean twenty times a day. It helps for a minute.”",
    observed: "Her hands are red and cracked. She has just touched the clinic door handle as part of the plan and is holding her hands away from her body.",
    culture: "Purity and cleanliness rituals are important in her family, which makes it harder to tell her habits from her OCD.",
    beats: [
      {
        says: "“Can you just tell me my hands are clean? Please, just say it once.”",
        hints: [
          "Think about what reassurance does in OCD.",
          "Reassurance works like a compulsion: brief relief, then the doubt returns stronger. The plan is to stay with the anxiety.",
          "The best choice explains kindly why you will not reassure, and stays with her while the anxiety settles.",
        ],
        choices: [
          ["b", "Gently explain that reassurance feeds OCD, and stay with her anxiety together", "Her anxiety rises, then slowly settles. She learns it passes without the ritual.", "Reassurance works like a compulsion. Staying with the anxiety teaches her that it passes on its own."],
          ["h", "“Yes, your hands are clean. You can relax now.”", "Instant relief, then she asks again in five minutes.", "Reassurance feeds the doubt and keeps OCD going."],
          ["p", "Ignore the question and carry on talking about her week at school", "No reassurance is given, but she feels unheard and anxious.", "Not reassuring is right, but without an explanation she feels dismissed."],
          ["a", "Remind her of the plan you agreed, and ask her to rate her anxiety every few minutes", "She rates it falling from eighty to forty over twenty minutes.", "Good exposure work, but a warm word about why you will not reassure helps her stay with it."],
          ["p", "Let her wash her hands once, quickly, so that she can concentrate on the rest of the session", "She washes, feels better, and the exposure is undone.", "Allowing the ritual during exposure stops her learning that the anxiety passes."],
        ],
      },
    ],
    concept: "Reassurance seeking in OCD",
    point: "Reassurance acts like a compulsion. Explain why you will not give it, stay with the person's anxiety, and help the family stop giving it too.",
    errors: ["Giving reassurance to calm the person.", "Refusing without explaining.", "Allowing rituals during exposure."],
    debrief: "Her husband's reassurance 'helps for a minute', which is exactly the problem: relief makes the doubt come back stronger. In exposure work, the clinician's warmth shows in staying with her and explaining why, not in saying the words she asks for. The next step is to bring her husband in, so he can support her without reassuring. Her cracked hands also need gentle care, and the doctor can advise on them.",
  }),

  rich("wy-t003", {
    who: "Meera, 28, checking OCD",
    setting: "You are a psychology trainee in a community mental health clinic in Indore, doing CBT under supervision.",
    present: "Meera, 28, a bank clerk, and her mother, who comes with her to every session.",
    history: "For two years she has checked the gas stove, locks and taps for up to an hour before leaving home. She is often late for work. Last week she phoned her mother from the clinic to check the stove again.",
    collateral: "Her mother says, “Before every session she asks me to go back and check the stove with her. If I refuse she cries.”",
    observed: "She keeps glancing at her phone, and asks if she can call home 'just once more'.",
    culture: "Her family has always helped with her checking to keep the peace at home.",
    beats: [
      {
        says: "She asks you to come with her to check the stove at home before every session.",
        hints: [
          "Think about what checking does to OCD over time.",
          "Each check brings brief relief and strengthens the urge. Exposure with response prevention means leaving without checking and riding out the anxiety.",
          "The best choice plans exposure with her and does not join the ritual.",
        ],
        choices: [
          ["b", "Agree a plan where she leaves home without checking and sits with the anxiety", "Her anxiety rises then falls. Over weeks the urge to check weakens.", "Exposure with response prevention weakens the cycle. Joining her checks would feed it."],
          ["p", "Check once with her to calm her so the session can start, and plan to work on it later", "She feels better briefly and asks again next week.", "Joining the ritual reinforces it."],
          ["h", "Tell her that the checking is silly and that she should just stop", "She feels ashamed and hides her checking.", "Shame drives OCD underground and does not stop it."],
          ["a", "Ask her mother to stop checking with her from today, without a plan", "Meera is distressed and the family fights.", "Family stopping the ritual is part of the work, but it needs a shared, graded plan."],
          ["p", "Suggest she takes a photo of the stove before leaving so that she can look at it later", "She looks at the photo twenty times a day.", "A photo becomes a new form of checking."],
        ],
      },
    ],
    concept: "Exposure and response prevention for checking",
    point: "Checking and helping someone check keep OCD going. Plan graded exposure with response prevention with the person and the family.",
    errors: ["Joining the ritual.", "Shaming the person.", "Replacing one check with another."],
    debrief: "OCD grows through relief: each check calms the doubt for a moment and makes the next urge stronger. Families often join rituals out of love. The work is a graded plan, agreed with Meera, to leave without checking and let the anxiety fall on its own, with her mother learning to support without checking. Watch out for disguised checks, such as photos or phone calls.",
  }),

  rich("wy-l022", {
    who: "Rekha, 34, with skin picking",
    setting: "You are a psychology trainee working with the dermatology department in a Hyderabad hospital.",
    present: "Rekha, 34, an accountant, referred by the dermatologist, alone with you.",
    history: "She has had sores on her face and arms for two years. They heal and reopen. The dermatologist has given creams and antibiotics twice. She picks at her skin when stressed or bored, often for an hour at night.",
    collateral: "The dermatologist's referral says, “Recurrent sores from picking. Please help.”",
    observed: "She keeps her sleeves pulled down and covers her chin with her hand. She says she is ashamed and has stopped going to family functions.",
    culture: "Relatives comment on her skin, and her mother tells her to 'just stop'.",
    beats: [
      {
        says: "“I know I do it. I just can't stop.”",
        hints: [
          "Think about what helps a body-focused repetitive behaviour, and who else is involved.",
          "Skin picking responds to habit reversal therapy, which builds awareness and a competing response. The skin still needs the dermatologist.",
          "The best choice offers habit reversal and keeps working with the dermatologist.",
        ],
        choices: [
          ["b", "Offer habit reversal therapy and keep the dermatologist informed", "Picking reduces and the sores heal.", "Habit reversal targets the behaviour, and joint care looks after the skin."],
          ["p", "Say it is a skin problem only and leave the treatment to the dermatologist", "The sores keep reopening.", "Treating only the skin misses the behaviour behind it."],
          ["h", "Tell her firmly to stop picking, and to wear gloves at all times", "She tries, fails, and feels more ashamed.", "Without help, she cannot simply stop, and shame makes it worse."],
          ["a", "Ask her to keep a diary of when she picks, and see her again next month", "The diary shows night-time picking, but nothing else changes.", "Self-monitoring is the first step of habit reversal, but she needs the rest of the treatment too."],
          ["p", "Tell her mother that the picking is a sign of something deeper that you need to uncover first", "Her mother worries and pushes her to talk.", "Talking to her mother without Rekha's agreement breaks her trust, and habit reversal is the proven first step."],
        ],
      },
    ],
    concept: "Skin picking and habit reversal",
    point: "Skin picking is a body-focused repetitive behaviour. Habit reversal therapy helps; work with the dermatologist on the skin, and reduce shame.",
    errors: ["Telling the person to just stop.", "Treating only the skin.", "Delaying behaviour work."],
    debrief: "Rekha knows she picks; telling her to stop adds shame without help. Habit reversal therapy builds awareness of when and why she picks, and a competing response, such as holding a stress ball, for those moments. Joint care with the dermatologist treats infections and scars. Shame and withdrawal from family functions are signs her mood may be low, so ask about it.",
  }),

  rich("wy-t016", {
    setting: "You are a psychology trainee on an inpatient psychiatry unit in Kochi, working with the consultant.",
    present: "Mrs Menon, 70, in a ward bed, her son, 42, and her daughter-in-law.",
    history: "She has severe depression and has eaten very little for three weeks. She has not responded to two medicines. The consultant has recommended ECT. She can follow a conversation and has asked what it involves.",
    collateral: "Her son says, “We saw it in a film. They tie people down and shock them. It is cruel.”",
    observed: "She is thin and slowed, but listens carefully and asks quiet questions.",
    culture: "The family makes decisions together, and the son expects to decide for his mother.",
    beats: [
      {
        says: "Her son asks, “Is it really like in the films?”",
        hints: [
          "Think about honest information and whose decision this is.",
          "Modern ECT is given under anaesthesia with a muscle relaxant. It has benefits and risks, such as memory effects. She can follow the conversation, so her informed consent matters.",
          "The best choice explains it honestly, risks included, and involves her in the decision.",
        ],
        choices: [
          ["b", "With the consultant, explain modern ECT under anaesthesia, its benefits and risks like memory effects, and ask her", "They understand. She consents and improves.", "Honest information, risks included, lets her make an informed choice with the consultant."],
          ["h", "Agree that it can be frightening, and that the films are quite close to how it really is done", "They refuse out of fear.", "Film images of ECT are false and frightening."],
          ["p", "Tell them it is completely safe with no side effects at all, so they can all stop worrying about it", "She has memory gaps afterwards and feels misled.", "Not true. Memory effects should be explained."],
          ["p", "Tell the son that as the eldest he can sign the consent form for his mother on her behalf today, to save her the stress", "She is left out of a decision about her own body.", "She can understand, so her own informed consent is needed."],
          ["a", "Answer the son's question briefly, and ask the consultant to explain the details to them all", "The consultant explains, and she asks good questions.", "The consultant leads on consent; making sure she is in the room and part of it is your part too."],
        ],
      },
    ],
    concept: "Informed consent for ECT",
    point: "Explain modern ECT honestly: anaesthesia, benefits, and risks such as memory effects. A person who can understand gives their own informed consent; families support, they do not replace it.",
    errors: ["Over-reassuring about side effects.", "Letting film images stand.", "Letting family consent for a person who can decide."],
    debrief: "The family's fear comes from films, not from modern practice. Under the Mental Healthcare Act, ECT is given only with anaesthesia and a muscle relaxant. It can work well in severe depression with poor eating, and it has real risks, mainly memory effects, which must be explained honestly. Mrs Menon can follow and ask questions, so the decision is hers, made with the consultant, with her family supporting her.",
  }),

  rich("wy-a023", {
    setting: "You are a psychology trainee with the liaison psychiatry team in a Bengaluru hospital.",
    present: "Mrs Thomas, 70, a retired nurse, in a surgical ward bed, her two daughters, and the surgeon.",
    history: "She has a bowel blockage, and the surgeon advises an operation within days. She refuses. She has no psychiatric history and no memory problems. Her husband died after a similar operation five years ago.",
    collateral: "Her elder daughter says, “She is refusing life-saving surgery. That shows she has lost her mind.”",
    observed: "She is alert and oriented, explains the surgeon's advice in her own words, and says, “I watched my husband die after this. I would rather go peacefully.”",
    culture: "Her daughters feel that accepting her refusal would be a failure of duty.",
    beats: [
      {
        says: "Her daughter says, “She lacks capacity because she is refusing.”",
        hints: [
          "Think about what capacity is and is not.",
          "An unwise or unusual decision is not proof of incapacity. The test is whether she can understand, weigh up and communicate this decision.",
          "The best choice tests her ability for this decision, not the outcome she chose.",
        ],
        choices: [
          ["b", "Check whether she understands, weighs the consequences and can tell you her choice", "She understands and has clear reasons. She has capacity to refuse.", "Capacity is about her ability to decide, not whether others agree with her choice."],
          ["h", "Agree; refusing life-saving surgery is in itself a sign that she lacks capacity", "She is pressured into surgery she did not want.", "An unwise decision is not proof of incapacity."],
          ["p", "Ask the daughters to decide, since they know her best and she is elderly and frightened", "Her own voice is lost.", "Capacity is about her ability, not the family's view."],
          ["a", "Ask the psychiatrist to assess her capacity today, and share what she told you about her husband", "The psychiatrist finds she has capacity, and her reasons are heard.", "Right to involve the psychiatrist; your own careful questions about her understanding help that assessment."],
          ["p", "Tell her she must agree, because her daughters will be heartbroken if she does not", "She feels guilty and agrees, then regrets it.", "Pressure is not consent, and it ignores her reasons."],
        ],
      },
    ],
    concept: "Capacity and unwise decisions",
    point: "Capacity is decision-specific. A person who can understand, weigh and communicate a choice may refuse treatment, even if others think it unwise.",
    errors: ["Treating refusal as incapacity.", "Letting family decide for a capable adult.", "Using guilt or pressure."],
    debrief: "Mrs Thomas understands the surgery, its risks and what refusal means. Her reason, her husband's death after the same operation, is real and her own. That is capacity. The team can still help: explore her fears, explain how her case differs from her husband's, and check for depression, which can affect decisions. Her daughters need support too. But a capable adult's 'no' stands.",
  }),

  rich("wy-l023", {
    who: "Mr Sharma, 45, after normal heart tests",
    setting: "You are a psychology trainee taking referrals from the cardiology department of a Delhi hospital.",
    present: "Mr Sharma, 45, a shop owner, and his wife.",
    history: "Over eight months he has been to the emergency room six times with chest pain and a racing heart. His ECGs, blood tests, an echo and a treadmill test are all normal. His brother died of a heart attack at 48 last year.",
    collateral: "The cardiologist's note says, “Normal heart. Please help with anxiety.” His wife says he checks his pulse many times a day.",
    observed: "He keeps two fingers on his wrist while he talks, and asks if you can arrange 'one more test, just to be sure'.",
    culture: "In his family, a heart attack is a known killer, and doctors' reassurance is expected to settle things.",
    beats: [
      {
        says: "“I still think something is wrong with my heart.”",
        hints: [
          "Think about what keeps health anxiety going.",
          "Each normal test gives brief relief and then more fear. Checking and seeking tests keep the worry going. CBT targets the worry itself.",
          "The best choice offers CBT for health anxiety and keeps working with the cardiologist.",
        ],
        choices: [
          ["b", "Offer CBT for health anxiety, and keep the cardiologist informed", "His fear reduces and he stops going to the emergency room.", "CBT targets the worry and the checking that keep it going, with the cardiologist on the same page."],
          ["h", "Ask the cardiologist for more heart tests so that he can feel sure", "The next test is normal; a week later he is back.", "More tests feed health anxiety."],
          ["p", "Reassure him once and discharge him, since the tests are normal and he is fit", "He is back in the emergency room within a month.", "Reassurance alone fades fast."],
          ["a", "Explain how anxiety can cause chest pain and a racing heart, and link it to his brother's death", "He listens and feels understood, though the pulse checking goes on.", "A good start to the work; the checking and test-seeking still need CBT."],
          ["p", "Tell him the problem is all in his mind and that his heart is perfectly fine", "He feels dismissed and goes to another hospital.", "His symptoms are real; dismissing them pushes him to seek more tests."],
        ],
      },
    ],
    concept: "Health anxiety after normal tests",
    point: "In health anxiety, more tests and repeated reassurance feed the fear. Offer CBT, keep the medical team on board, and explain how anxiety causes real symptoms.",
    errors: ["Ordering more tests.", "Relying on reassurance.", "Dismissing the symptoms as imaginary."],
    debrief: "His brother's sudden death is the obvious trigger, and it is grief as well as fear. Pulse checking and repeated tests keep the anxiety alive. CBT helps him notice those habits, test his fears, and drop the checking. The cardiologist's agreement matters, so that he does not get mixed messages. His grief and his mood are worth asking about too. New or different chest pain still needs a doctor.",
  }),

  rich("wy-c008", {
    setting: "You are a psychology trainee at a university counselling centre in Delhi.",
    present: "Priya, 20, a second-year student, alone with you. Her friend is waiting outside.",
    history: "Last night at a party, a classmate sexually assaulted her in a room upstairs. She came to the centre this morning. She has not showered or changed, and has not told her family.",
    collateral: "Her friend told the receptionist, “She did not sleep. She keeps saying it was her fault.”",
    observed: "She is pale and shaking, holds her bag tightly, and speaks in a whisper. She has a bruise on her wrist.",
    culture: "She fears her parents will blame her and take her out of college.",
    beats: [
      {
        says: "“I don't know what to do. Maybe I should just forget it.”",
        hints: [
          "Think about what she needs first, and who should make the decisions.",
          "Believe her, check her safety and physical needs, and give her real choices. Control was taken from her; giving it back matters.",
          "The best choice believes her, checks safety and medical needs, and explains her options.",
        ],
        choices: [
          ["b", "Believe her, check her safety and injuries, and explain her options, such as a medical check", "She chooses a medical check and support now.", "Belief and real choices give back some control. A same-day medical check looks after her health and keeps options open."],
          ["p", "Tell her she must report to the police right now, or the case against him will be much weaker", "She feels pressured and leaves.", "Pressure removes her control. Reporting is her choice; you can explain the options."],
          ["h", "Ask what she was wearing and whether she had been drinking at the party", "She stops talking.", "Victim-blaming deepens trauma and silences her."],
          ["p", "Tell her it might be best to forget it, since she has her studies to think about", "She goes home alone and tells no one.", "This silences her and closes off her options."],
          ["a", "Tell her it is not her fault, and ask if she would like her friend to come in now", "Her friend comes in, and she feels less alone.", "Kind, and support helps, but she also needs to hear her medical and legal options today."],
        ],
      },
    ],
    concept: "Responding to a recent sexual assault",
    point: "Believe the survivor, check safety and injuries, and explain her options (a medical check, emergency contraception, reporting, support) so that she can choose. Never blame or pressure.",
    errors: ["Victim-blaming questions.", "Pressuring her to report.", "Advising her to forget it."],
    debrief: "After an assault, the first words decide whether she keeps talking: it is not her fault, and you believe her. Then practical safety: injuries, a medical check (every hospital, government or private, must treat survivors free of charge; the hospital informs the police, but whether she makes a complaint is her choice), emergency contraception and tests, and her options about reporting, explained clearly so that she decides. Her self-blame and lack of sleep need follow-up, and ask gently about thoughts of harming herself.",
  }),

  rich("wy-f058", {
    who: "Rohan, 14, parents divorcing",
    setting: "You are a psychology trainee in a child guidance clinic in Ahmedabad.",
    present: "Rohan, 14, alone with you for part of the session. Each parent waits separately.",
    history: "His parents separated six months ago and are in a custody case. He lives with his mother during the week and his father at weekends. His marks have fallen and he has headaches on Sunday evenings.",
    collateral: "His mother asks you to find out 'who his father is seeing'. His father asks you to tell him 'what his mother says about me'.",
    observed: "He looks tired, speaks quietly, and says he 'hates going home either way'.",
    culture: "Divorce is still stigmatised in his community, and both families blame the other parent.",
    beats: [
      {
        says: "“Mum wants me to tell her about Papa's house. Papa wants me to tell him what Mum says.”",
        hints: [
          "Think about whose job it is to protect him from the conflict.",
          "Being caught between parents harms children. The adults, not the child, need to change.",
          "The best choice helps the parents keep him out of it, while supporting him.",
        ],
        choices: [
          ["b", "Tell him it is not his job, and meet each parent to help them keep him out of it", "He feels relieved and less torn.", "Keeping children out of conflict protects them, and that change has to come from the adults."],
          ["p", "Tell him to refuse both parents and handle it himself from now on", "He cannot say no to his parents and stays caught.", "The burden belongs to the adults, not to a 14-year-old."],
          ["h", "Agree to pass on to each parent what he tells you, so they can sort it out", "He stops talking to you.", "You become another channel in the conflict and lose his trust."],
          ["h", "Ignore it, since what happens between the parents is not part of his therapy", "He stays caught in the middle.", "Ignoring the conflict leaves the cause of his distress untouched."],
          ["a", "Suggest the parents see a family counsellor together to settle their differences", "One parent refuses, and nothing changes for him.", "Joint help is good if both agree, but you can also meet each parent now to protect him."],
        ],
      },
    ],
    concept: "Children caught in parental conflict",
    point: "Children caught between separating parents suffer most from the conflict. Help the parents keep the child out of it; do not make the child responsible.",
    errors: ["Making the child handle it.", "Becoming a messenger.", "Ignoring the conflict."],
    debrief: "Rohan's Sunday headaches and falling marks fit a child caught in the middle. The divorce itself is less harmful than being asked to spy. The work is with the parents: explain the harm, agree rules (no questions about the other home, no messages through him), and keep his sessions private. Ask him gently about his mood and safety too, since teens in high-conflict separations are at higher risk of depression.",
  }),

  rich("wy-a013", {
    setting: "You are a psychology trainee in a psychiatry OPD in Lucknow, writing the mental state examination.",
    present: "Vijay, 30, a mechanic, and his father.",
    history: "He has had psychosis for two years and was admitted once. He believes his neighbours put chemicals in his water. He takes his medicine only when his father watches.",
    collateral: "His father says, “He knows something is wrong. He says his head is not right, but he blames the neighbours.”",
    observed: "He says he has trouble sleeping and thinking clearly, and that the tablets 'help a little with sleep'. He denies being ill.",
    culture: "In his family, mental illness is seen as shameful, and 'tension' is the accepted word.",
    beats: [
      {
        says: "Your supervisor asks, “What will you write for insight?”",
        hints: [
          "Think about whether insight is all or nothing.",
          "Insight has parts: noticing a change, putting it down to illness, and accepting treatment. He may have some and not others.",
          "The best choice asks about each part and records what he has.",
        ],
        choices: [
          ["b", "Ask if he has noticed changes, what causes them, and whether treatment could help", "He knows something is wrong and that tablets help sleep, but blames neighbours. Partial insight.", "Insight has layers. Recording each one guides consent, adherence and the plan."],
          ["p", "Write 'insight absent' because he does not accept that he is ill", "The note misses what he does accept.", "Insight has parts: awareness of change, attribution to illness, and acceptance of treatment."],
          ["h", "Skip insight, since it is obvious he has none and it does not change anything", "A useful starting point for the plan is lost.", "Insight guides consent, adherence and risk planning."],
          ["a", "Write 'partial insight' and note that he takes the medicine only when his father is watching him", "The note is fair, but does not say which parts he has.", "Close, but naming each layer helps the next clinician build on it."],
          ["p", "Ask his father whether Vijay has insight and write down what the father says", "The note records the father's view, not Vijay's.", "Insight is judged from the person's own account."],
        ],
      },
    ],
    concept: "Insight in layers",
    point: "Insight is not all or nothing. Ask whether the person notices a change, what they think causes it, and whether treatment could help, and record each.",
    errors: ["Writing 'insight absent' from one answer.", "Skipping insight.", "Recording the family's view as the patient's."],
    debrief: "Vijay notices he is not sleeping or thinking clearly, and that tablets help his sleep. He does not see the neighbour belief as illness. That is partial insight, and it gives a way in: work with what he accepts (sleep, clearer thinking) rather than arguing about the belief. Recording insight in layers helps the team plan treatment he can agree to.",
  }),

  rich("wy-t015", {
    setting: "You are a psychology trainee on an inpatient unit in Hyderabad, at the team's weekly review.",
    present: "The consultant, the registrar, a nurse and you, discussing Mr Rao, 50, a bus conductor.",
    history: "He has had depression for a year. He has tried two antidepressants, each for eight weeks at the right dose, without benefit. His thyroid has never been tested. He was admitted two days ago.",
    collateral: "His wife told you yesterday that he drinks 'a quarter bottle most nights' and hides it from the doctors.",
    observed: "He is slowed and tearful. On the ward he shakes in the mornings and sweats a lot.",
    culture: "He is ashamed of his drinking and fears losing his job if it is known.",
    beats: [
      {
        says: "The registrar says, “Two failed antidepressants. Let's add a third.”",
        hints: [
          "Think about why a treatment might not be working.",
          "Before calling depression resistant, check the diagnosis, whether the medicine is taken, alcohol, and physical causes like the thyroid.",
          "The best choice shares the alcohol history and asks for a review of these first.",
        ],
        choices: [
          ["b", "Share what his wife said about drinking and his morning shakes, and ask for alcohol, thyroid and adherence reviews", "He has hidden alcohol use. Treating it, and checking the thyroid, helps.", "Hidden alcohol use and untested physical causes are common reasons treatment seems to fail."],
          ["p", "Agree to add another medicine, since the depression is severe and he needs help now, not later", "The third medicine also fails.", "Possible later, but the diagnosis, alcohol and adherence should be checked first."],
          ["h", "Tell him gently that some people just never get better from depression, so he should accept it", "He feels hopeless and stops attending.", "It is untrue; many people respond to later steps."],
          ["a", "Mention to the doctor that his morning shaking and sweating on the ward may need a medical look before any other change", "The doctor checks him, and asks about alcohol.", "Good observation; saying what his wife told you makes the picture clear."],
          ["p", "Keep his wife's account private, since he has not told the doctors about the drinking himself", "The team keeps treating the wrong problem.", "Information that changes his treatment needs to reach the team, ideally with his agreement."],
        ],
      },
    ],
    concept: "Reviewing before escalating",
    point: "Before calling depression treatment-resistant, review the diagnosis, adherence, alcohol and other substances, and physical causes such as the thyroid.",
    errors: ["Adding medicine without review.", "Telling the patient he will not improve.", "Keeping key information from the team."],
    debrief: "Two antidepressants at proper doses without benefit is a reason to step back, not just to add more. His wife's account and his morning shakes point to hidden heavy drinking, which deepens depression and blocks treatment. An untested thyroid is another gap. Sharing what you know, ideally after talking with him about it, is part of good team work. He may also be at higher suicide risk, so ask.",
  }),

  rich("wy-t060", {
    who: "Shabnam, 28, years of childhood abuse",
    setting: "You are a clinical psychology trainee in a trauma clinic in Kolkata, supervised weekly.",
    present: "Shabnam, 28, a data entry worker, alone with you for her third session.",
    history: "She was sexually abused by a relative from age 8 to 14. She has nightmares, flashbacks, cuts her arms when overwhelmed, and her mood swings within a day. She has a safety plan from the psychiatrist, who sees her monthly.",
    collateral: "Her psychiatrist's note says, “Complex PTSD. Last self-harm two weeks ago. Not suicidal at review.”",
    observed: "She keeps her sleeves down, sits near the door, and loses track of the conversation when the abuse is mentioned.",
    culture: "Her family does not know about the abuse, and she lives with them.",
    beats: [
      {
        says: "“I want to get rid of the memories. Can we start with what happened?”",
        hints: [
          "Think about what she needs in place before trauma processing.",
          "In complex trauma, safety and stabilisation come first: coping skills, self-harm alternatives, managing dissociation. Processing follows.",
          "The best choice explains the phases and starts with safety and stabilisation.",
        ],
        choices: [
          ["b", "Explain the phases, and begin with safety and stabilisation before processing", "She stabilises and progresses.", "Phased care builds the skills she needs, so processing does not overwhelm her."],
          ["h", "Start detailed trauma exposure today, since the trauma is the root of all her difficulties", "She is overwhelmed and cuts that night.", "Starting with exposure, before she can manage distress, may overwhelm her."],
          ["p", "Focus only on her moods and leave the trauma out of therapy altogether", "Her moods steady a little, but the flashbacks go on.", "Focusing only on moods misses the trauma."],
          ["p", "Agree to start, but teach her a grounding skill first to use if she drifts", "She uses it twice, and the session is hard but safe.", "Grounding helps, but one skill is not enough stabilisation before trauma work, given her recent self-harm."],
          ["p", "Tell her she is not ready for any trauma work and may never be", "She feels hopeless.", "Readiness can be built. Saying 'never' takes away hope."],
        ],
      },
      {
        says: "“I feel ready to talk about the abuse now.”",
        context: "Three months later. She has not self-harmed for eight weeks and uses grounding skills well.",
        hints: [
          "Think about how to check readiness and pace the work.",
          "Readiness is shown by stable coping and safety. Processing then goes at her pace, with skills ready.",
          "The best choice checks coping and safety, then starts processing at her pace.",
        ],
        choices: [
          ["b", "Check her coping skills and safety, then start processing at her pace", "She processes memories safely.", "Stable coping and no recent self-harm show readiness; pacing keeps her in control."],
          ["h", "Push for every detail of the abuse in one long session to get it over with", "She is overwhelmed and dissociates.", "Pushing for every detail at once overwhelms her."],
          ["p", "Tell her to wait another year to be sure she is completely stable first", "She feels you doubt her and loses momentum.", "Delay is not needed when she is ready."],
          ["a", "Agree, and ask your supervisor to review the plan before the next session", "Your supervisor agrees, and you start next week.", "Supervision is wise; check her coping and safety with her today too."],
        ],
      },
    ],
    concept: "Phased treatment for complex trauma",
    point: "In complex trauma, start with safety and stabilisation, then trauma processing, then reintegration. Move on when coping is stable, at the person's pace.",
    errors: ["Starting exposure before stabilisation.", "Ignoring the trauma.", "Delaying when the person is ready."],
    debrief: "Shabnam's wish to 'start with what happened' is understandable, but self-harm, mood swings and dissociation show she needs stable coping first. Phased care builds skills for distress, self-harm and drifting. Three months later, eight weeks without self-harm and good grounding show readiness. Keep in touch with her psychiatrist and keep checking for suicidal thoughts, which can rise during processing.",
  }),

  rich("wy-a031", {
    setting: "You are a psychology trainee in a college counselling centre in Chandigarh.",
    present: "Sahil, 21, an engineering student, alone with you for his second session.",
    history: "He was referred for depression after failing a semester. He has low mood, poor sleep and has stopped seeing friends. You asked about suicide last week: he has passive thoughts that life is not worth living, no plan.",
    collateral: "His roommate told the warden he 'spends hours in the bathroom' and repeats prayers under his breath.",
    observed: "He looks embarrassed, avoids eye contact, and says he has 'bad thoughts' he cannot share.",
    culture: "He comes from a religious family and feels his thoughts are sinful.",
    beats: [
      {
        says: "“I have bad thoughts. I can't tell you what they are.”",
        hints: [
          "Think about why someone might hide thoughts, and what could help him say them.",
          "Shame hides OCD. Naming common themes gently, such as harm, sex or religion, tells him others have them too.",
          "The best choice names common unwanted thoughts and asks gently.",
        ],
        choices: [
          ["b", "“Some people have unwanted thoughts about harm, sex or religion. Is it like that?”", "He has sexual and blasphemous intrusive thoughts and is relieved to name them.", "Naming common themes reduces shame and helps OCD be found."],
          ["h", "Leave it for now, since he is clearly not ready to talk about them", "He stays alone with his shame.", "Shame hides OCD. A gentle question helps."],
          ["a", "Tell him he can write them down and bring them next week if he wants to", "He brings a note next week, folded small.", "Possible, but naming common themes now reduces shame sooner."],
          ["p", "Ask him whether the thoughts mean that he secretly wants to do these things", "He looks horrified and shuts down.", "This confirms his worst fear. Intrusive thoughts are unwanted, not wishes."],
          ["p", "Tell him the thoughts are just part of his depression and will pass when his mood lifts", "The rituals in the bathroom continue.", "This misses OCD, which needs its own treatment."],
        ],
      },
    ],
    concept: "Asking about hidden obsessions",
    point: "Many people with OCD hide their thoughts out of shame. Name common themes gently (harm, sex, religion) so they can say them. Intrusive thoughts are unwanted, not wishes.",
    errors: ["Leaving it unasked.", "Implying the thoughts are wishes.", "Putting everything down to depression."],
    debrief: "The roommate's account of hours in the bathroom and repeated prayers points to rituals. Sahil's 'bad thoughts' are likely intrusive thoughts that horrify him, which is the hallmark of OCD. Naming common themes tells him he is not alone or wicked. OCD and depression often occur together, and the shame of hidden thoughts can deepen hopelessness, so keep checking his suicidal thoughts.",
  }),

  rich("wy-t053", {
    setting: "You are a psychology trainee in a hospital trauma service in Chennai.",
    present: "Asha, 30, a nurse, alone with you for her fifth session.",
    history: "She was trapped in a bus accident a year ago in which two people died. She has nightmares, avoids buses and cannot drive past the place. You agreed to start prolonged exposure therapy.",
    collateral: "Her husband says she has started taking autos to work, which costs most of her salary.",
    observed: "Today she is tense, picks at her nails, and asks whether she could 'just do relaxation for a while'.",
    culture: "At work she is known as the calm one, and she feels ashamed of being afraid.",
    beats: [
      {
        says: "“I'm scared of going back into the memory. What if I can't cope?”",
        hints: [
          "Think about how to keep her in a treatment that works.",
          "Exposure works for PTSD, but going too fast or avoiding it altogether both fail. Pacing and skills keep her in treatment.",
          "The best choice builds skills and trust, then paces the exposure.",
        ],
        choices: [
          ["b", "Build skills and trust first, then pace the exposure in small steps she agrees to", "She completes therapy and her nightmares fade.", "Pacing keeps her in a treatment that works."],
          ["h", "Start full exposure to the whole memory today, so she does not lose her courage", "She panics and drops out.", "Starting full exposure too soon overwhelms people."],
          ["p", "Agree to drop the exposure and use only relaxation, since the memories are too painful", "She feels calmer but the nightmares remain.", "Relaxation alone is less effective for PTSD."],
          ["a", "Explain why exposure helps, and ask her to rate her fear before you decide together", "She understands and agrees to try a small step next week.", "Good explanation; adding skills and a clear first step makes it safer still."],
          ["p", "Tell her that as a nurse she should be used to frightening situations by now", "She feels ashamed and goes quiet.", "Shame makes her less likely to stay in treatment."],
        ],
      },
    ],
    concept: "Pacing exposure in PTSD",
    point: "Exposure-based therapy works for PTSD. Build trust and coping skills, explain the rationale, and pace exposure in agreed steps; avoid both rushing and avoiding.",
    errors: ["Starting full exposure too soon.", "Dropping exposure for relaxation alone.", "Shaming the person's fear."],
    debrief: "Her fear of 'going back in' is normal and is part of what exposure treats. The skill is to keep her in the treatment by pacing it: explain how avoidance keeps PTSD going, build grounding skills, and start with steps she chooses. The cost of avoiding buses is already high for her family. Being 'the calm one' adds shame, which is worth naming gently.",
  }),

  rich("wy-t014", {
    setting: "You are a psychology trainee in a perinatal mental health clinic in Lucknow, working with the psychiatrist and obstetrician.",
    present: "Fatima, 28, a school teacher, 16 weeks pregnant, and her husband.",
    history: "She has moderate depression for three months, with poor sleep, crying and loss of interest. She had a similar episode two years ago that improved with an antidepressant. She stopped all medicine when she found she was pregnant.",
    collateral: "Her husband says, “Her mother says any tablet will harm the baby.”",
    observed: "She is tearful and tired, and holds her stomach protectively when medicine is mentioned. She says she has no thoughts of harming herself.",
    culture: "Elders in the family have strong views about medicine in pregnancy.",
    beats: [
      {
        says: "“I'm scared any treatment will hurt my baby.”",
        hints: [
          "Think about the risks on both sides.",
          "Untreated depression in pregnancy also carries risks for mother and baby. The choice of medicine is for her and her doctors, with clear information.",
          "The best choice explains both sets of risks and decides with her and her doctors.",
        ],
        choices: [
          ["b", "Explain that untreated depression has risks too, and set up a talk with her doctors on medicine", "She chooses therapy and close review with the psychiatrist.", "Shared decisions balance both sets of risks, and she stays in control."],
          ["h", "Tell her to avoid all treatment until the baby is born, since that is the safest option", "Her depression deepens over the months.", "Untreated depression also harms mother and baby."],
          ["h", "Tell her that antidepressants are completely safe in pregnancy and that she should restart hers", "She restarts without the psychiatrist's review.", "Not accurate, and medicine decisions are for the psychiatrist with her."],
          ["a", "Offer CBT now, and ask the psychiatrist to discuss medicine options with her this week", "She starts CBT and sees the psychiatrist.", "Good plan; explaining the risks of untreated depression helps her weigh it."],
          ["p", "Tell her mother's view is old-fashioned and that she should ignore her family", "She feels torn between you and her family.", "Dismissing the family makes her choice harder."],
        ],
      },
    ],
    concept: "Treating depression in pregnancy",
    point: "Untreated depression in pregnancy carries risks too. Offer psychological therapy, and help the woman make an informed decision about medicine with her psychiatrist and obstetrician.",
    errors: ["Advising no treatment.", "Over-reassuring about medicine.", "Dismissing the family."],
    debrief: "Fatima is caught between her own fear, her mother's view and her illness. Untreated depression can affect sleep, nutrition, antenatal care and bonding, and raises the risk of postnatal depression. Psychological therapy is a safe first step. Whether to restart medicine is a decision for her with the psychiatrist and obstetrician, who can weigh her past good response. Keep asking about her mood and any thoughts of harm through the pregnancy.",
  }),

  rich("wy-a007", {
    setting: "You are a psychology trainee with the liaison team on a medical ward in Ahmedabad.",
    present: "Mrs Shah, 79, in a ward bed, and her daughter.",
    history: "She was admitted two days ago with a chest infection. Before that she managed her own home and her accounts. Since last night she has been muddled and restless.",
    collateral: "Her daughter says, “She did the crossword every day last week. Today she did not know me for a minute.”",
    observed: "She drifts off mid-sentence, picks at the sheet, and her attention wanders to the window. She is not drowsy.",
    culture: "The family assumes 'old age' is the cause, and has asked about a memory clinic.",
    beats: [
      {
        says: "The doctor asks you to check her cognition.",
        hints: [
          "Think about which test comes first, and why.",
          "If attention is poor, memory and other tests cannot be trusted. Poor attention with a sudden onset points to delirium.",
          "The best choice tests attention first, then orientation and memory.",
        ],
        choices: [
          ["b", "Test attention first, such as the months backwards, then orientation and memory, and tell the doctor", "She cannot do the months backwards. Poor attention points to delirium.", "Memory tests are unreliable when attention is poor. Testing attention first shows the delirium."],
          ["h", "Ask her only for the Prime Minister's name and record the answer", "One question tells you very little.", "One question cannot assess cognition and may reflect education, not illness."],
          ["p", "Do a full memory test straight away, starting with recall of a long address and five words, then report the score", "She fails, and the note says 'dementia'.", "Memory tests are unreliable if attention is poor. Check attention first."],
          ["a", "Ask her daughter how she was a week ago, then begin with simple orientation questions", "The history shows a sudden change; she is unsure of the date.", "The history is vital; testing attention first would show why she is muddled."],
          ["p", "Suggest the memory clinic as the family asks, and test her there in a month", "The delirium is missed on the ward.", "A sudden change in hospital is delirium until proven otherwise."],
        ],
      },
    ],
    concept: "Testing attention before memory",
    point: "In a confused older person, test attention first. Poor attention with a sudden onset suggests delirium, which needs a medical cause found and treated.",
    errors: ["Relying on one question.", "Testing memory before attention.", "Calling sudden confusion dementia."],
    debrief: "A week ago she did the crossword; now she drifts off mid-sentence after a chest infection. That sudden change with poor attention is delirium. Testing attention first (months backwards, serial sevens) shows it; a memory test would wrongly suggest dementia. Tell the doctor, so the medical cause is treated, and help the family understand that this is usually reversible.",
  }),

  rich("wy-c058", {
    who: "Mr Gupta, 50, just told he has cancer",
    setting: "You are a psychology trainee with the psycho-oncology service in a cancer hospital in Mumbai.",
    present: "Mr Gupta, 50, a textile trader, alone in a side room after his oncologist's visit. His wife has gone to the pharmacy.",
    history: "An hour ago he was told he has stomach cancer that has spread to his liver. Treatment can control it for a time but not cure it. His father died of cancer after a long, painful illness.",
    collateral: "The oncology nurse says he asked her how many of his sleeping tablets would be 'too many'.",
    observed: "He is calm and quiet, staring at the floor. He has a strip of sleeping tablets on the bedside table.",
    culture: "He is the family's main earner and says he does not want to be a burden.",
    beats: [
      {
        says: "“I'll just end it before it gets bad, like it did for my father.”",
        hints: [
          "Think about risk first, even in the middle of bad news.",
          "A stated wish to die, a question about tablets, and a strip on the table mean you must ask directly and act now.",
          "The best choice asks about suicide, removes the means, stays with him and gets help today.",
        ],
        choices: [
          ["b", "Ask about suicide directly, have the tablets removed, stay with him and call the psychiatrist", "He has a plan for tonight. Support and a same-day review reduce the risk.", "A plan and means at hand mean high risk. Asking, removing means and staying with him are what keep him safe."],
          ["h", "Tell him not to think like that, because cancer is very treatable nowadays", "He goes quiet with his plan unspoken.", "Reassurance about treatment does not check risk, and here it is not true."],
          ["h", "Change the subject to the details of his chemotherapy plan and the next scans", "He feels his despair is not welcome.", "Skipping to treatment details ignores his despair and the risk."],
          ["h", "Listen, then leave him to rest and come back when his wife returns", "He is alone with the tablets.", "Leaving a person with a plan alone with the means is dangerous. Stay with him and get help now."],
          ["a", "Ask gently what he fears most, then ask about suicide, keeping the tablets well out of his reach", "He talks about his father, then says yes, tonight. You stay and call the psychiatrist.", "A kind way in, as long as the direct question, removing the tablets and getting help follow at once."],
        ],
      },
    ],
    concept: "Suicide risk after a serious diagnosis",
    point: "After bad news, a wish to die can be a real plan. Ask directly, remove means, stay with the person and arrange same-day review.",
    errors: ["Reassuring about treatment.", "Moving to treatment details.", "Leaving the person alone with means."],
    debrief: "The hour after a serious diagnosis is a time of high suicide risk, especially when the person has watched a parent suffer. His question to the nurse and the tablets on the table make this urgent. Ask plainly, remove the means, do not leave him alone, and get the psychiatrist today. Later, much of the fear (pain, being a burden) can be eased by good palliative care, and that is part of the help.",
  }),

  rich("wy-c044", {
    who: "Nisha, 30, with contamination OCD",
    setting: "You are a psychology trainee offering online CBT from a clinic in Bengaluru during an outbreak of a respiratory infection.",
    present: "Nisha, 30, a software tester, on a video call from home.",
    history: "She has had contamination OCD since college, well controlled with ERP last year. Since news of the outbreak three weeks ago, she washes for six hours a day and has stopped going out.",
    collateral: "Her husband sent a message: “She makes me wash for twenty minutes when I come in. The children are scared to touch anything.”",
    observed: "Her hands look raw. She is distressed and quotes news reports about the infection.",
    culture: "Health advice on family WhatsApp groups is frequent, often frightening, and sometimes wrong.",
    beats: [
      {
        says: "“But this time the danger is real. How can washing be wrong?”",
        hints: [
          "Think about the difference between sensible hygiene and OCD rituals.",
          "Public health advice gives reasonable limits. Washing beyond them is a ritual that feeds OCD.",
          "The best choice agrees limits based on public health advice and continues ERP.",
        ],
        choices: [
          ["b", "Agree reasonable hygiene limits based on public health advice, and continue ERP", "She follows the guidance without extra rituals.", "Real threats need sensible hygiene, not rituals. Public health advice sets the line."],
          ["p", "Tell her to wash even more to be safe, since the outbreak is real and hygiene matters", "Her washing climbs to eight hours a day.", "Encouraging more washing feeds the OCD."],
          ["h", "Laugh and tell her she is overreacting like everyone on WhatsApp", "She hides her rituals from you.", "Mocking her fear shames her and breaks trust."],
          ["a", "Pause ERP until the outbreak is over, and focus on reducing her distress for now", "She feels calmer, but the rituals keep growing.", "Some easing is reasonable, but stopping all work lets the OCD grow."],
          ["p", "Send her the latest news reports so that she can see how serious the outbreak really is", "She reads them for hours and washes more.", "Checking news becomes another ritual."],
        ],
      },
    ],
    concept: "OCD under real threats",
    point: "When a real threat appears, use public health advice to set sensible hygiene limits, and keep ERP going for washing beyond them. Help families stop joining rituals.",
    errors: ["Encouraging extra washing.", "Mocking the fear.", "Stopping all treatment."],
    debrief: "OCD feeds on real threats as well as imagined ones. The line between sensible hygiene and ritual is public health advice: wash as recommended, not for six hours. Keeping ERP going, adapted, stops the relapse growing. Her husband and children are now caught up in her rituals, so family work matters. Limiting news checking is part of the plan, and her raw hands need care from the doctor.",
  }),

  rich("wy-l015", {
    setting: "You are a psychology trainee with the liaison psychiatry team on a surgical ward in Pune.",
    present: "Mrs Kulkarni, 62, a retired teacher, in a ward bed, and the vascular surgeon.",
    history: "She has diabetes and a severe foot infection with gangrene. The surgeon advises a below-knee amputation. She has had depression for ten years, well treated. She refuses the operation.",
    collateral: "The surgeon says, “She has a psychiatric history. Can you say she lacks capacity so we can go ahead?”",
    observed: "She is sad but alert, and explains clearly: she understands she may die without surgery, but would rather risk it than live without her leg. She has made a will.",
    culture: "Her son lives abroad, and she says she does not want to be a burden on anyone.",
    beats: [
      {
        says: "The surgeon asks, “She has depression. Doesn't that mean she can't decide?”",
        hints: [
          "Think about what decides capacity.",
          "A diagnosis does not decide capacity. The test is her ability to understand, weigh and communicate this decision. Depression can affect that, so check.",
          "The best choice assesses capacity for this decision, including whether depression is distorting it.",
        ],
        choices: [
          ["b", "Assess capacity for this decision, and check whether depression is shaping her reasons", "She has capacity, and her depression is not driving the choice. Her choice stands.", "Capacity is decision-specific. A diagnosis alone does not remove it, but its effect on the decision is checked."],
          ["h", "Say she lacks capacity because she has a long history of depression", "She is operated on against her will.", "A diagnosis does not decide capacity."],
          ["p", "Say she has capacity because she is calm and polite throughout the conversation", "No one tests her understanding.", "A calm manner is not the test of capacity."],
          ["a", "Ask the psychiatrist to assess her capacity today, and share her clear account with them", "The psychiatrist confirms capacity and checks her mood.", "Right to involve the psychiatrist; your own careful questions help that assessment."],
          ["p", "Suggest the team waits until her son flies in, so that he can decide for her", "The infection spreads while they wait.", "Her son cannot decide for a capable adult, and delay is dangerous."],
        ],
      },
    ],
    concept: "Capacity is decision-specific",
    point: "A mental illness does not by itself remove capacity. Assess the specific decision, and check whether symptoms such as hopelessness are distorting it.",
    errors: ["Using a diagnosis to decide capacity.", "Using a calm manner as the test.", "Waiting for a relative to decide."],
    debrief: "The surgeon wants a shortcut, but capacity is about this decision, not her history. Mrs Kulkarni understands the risk, has weighed it, and has made a will. That suggests capacity, but in someone with depression who says she does not want to be a burden, a will is also a reason to ask gently about hopelessness and thoughts of suicide. Depression could still distort her reasons ('not wanting to be a burden'), so the psychiatrist checks her mood now. If she is not depressed and still refuses, her choice stands, and the team supports her with honest information and pain relief.",
  }),

  rich("wy-c009", {
    who: "Mr Iyer, 45, laid off today",
    setting: "You are a psychology trainee on an employee counselling helpline for a large company in Chennai.",
    present: "Mr Iyer, 45, a team leader, on the phone from his car in the office car park.",
    history: "He was laid off this morning with forty others. He has a home loan and two children in school. He says he has not told his wife yet.",
    collateral: "His company's HR team shared the helpline number with everyone who was laid off.",
    observed: "His voice is shaking. He says he has been sitting in the car for two hours.",
    culture: "He is the only earner, and losing a job is a matter of deep shame in his family.",
    beats: [
      {
        says: "“How will I face my family? I've failed them.”",
        hints: [
          "Think about how he is now, before thinking about jobs.",
          "Sudden job loss with shame and isolation can bring suicidal thoughts. Ask about them, then plan the next few hours.",
          "The best choice acknowledges the shock, asks about suicide, and plans tonight together.",
        ],
        choices: [
          ["b", "Acknowledge the shock, ask about suicidal thoughts, and plan the next few hours together", "He feels less alone and has a plan for tonight and tomorrow.", "Shame and shock can bring suicidal thoughts. Asking, then planning the next hours, keeps him safe."],
          ["h", "Tell him to get a new job quickly and stop worrying so much", "He feels more alone with his shame.", "Dismissive advice leaves him alone with shame."],
          ["p", "Give him a list of job portals and recruitment agencies so he can start applying tonight", "He thanks you and hangs up.", "Useful later, but his emotional state and safety come first."],
          ["p", "Listen to how it happened, and help him plan how to tell his wife tonight", "He feels heard and plans to tell her, but no one asks about his safety.", "Good support, but leaving out the question about suicidal thoughts under-calls the risk."],
          ["p", "Tell him many people lose jobs and that he will be fine soon", "He goes quiet and ends the call.", "Reassurance before listening dismisses his distress."],
        ],
      },
    ],
    concept: "Support after sudden job loss",
    point: "After sudden job loss, acknowledge the shock, ask about suicidal thoughts, and plan the next hours. Practical help comes after.",
    errors: ["Jumping to job advice.", "Reassurance without listening.", "Not asking about suicide."],
    debrief: "Sitting alone in a car for two hours, not telling his wife, and saying 'I've failed them' all point to shame, which raises suicide risk in men who are the family's earners. The call needs three things: let him say what happened, ask plainly about thoughts of suicide, and plan the next hours (driving home safely, telling his wife, who he can call). Job help and money advice come later.",
  }),

  rich("wy-t001", {
    setting: "You are a psychology trainee in a community mental health clinic in Jaipur, working with the psychiatrist.",
    present: "Ankita, 27, a bank clerk, alone with you after the psychiatrist's assessment.",
    history: "She has had mild depression for two months after moving to a new city for work: low mood most days, poorer sleep and less interest, but she is working and eating. She has no thoughts of suicide. The psychiatrist suggested starting with talking therapy.",
    collateral: "Her friend told her that 'everyone with depression needs tablets'.",
    observed: "She is tearful at times but smiles, speaks clearly and has planned questions on her phone.",
    culture: "She worries that taking tablets will mean she is 'mental' in the eyes of her family.",
    beats: [
      {
        says: "“Do I need tablets for this?”",
        hints: [
          "Think about what usually helps mild depression, and whose decision tablets are.",
          "Mild depression often responds well to psychological therapy first. Medicine decisions are for the psychiatrist with her.",
          "The best choice explains that therapy works well for mild depression and plans review.",
        ],
        choices: [
          ["b", "Explain that therapy such as CBT works well for mild depression, and review in a few weeks", "She starts CBT and improves.", "Matching treatment to severity avoids needless medicine, and review catches any change."],
          ["p", "Tell her tablets are always needed for depression and that she should ask for them today", "She worries she is badly ill.", "Mild depression often responds to psychological treatment first, and medicine is the psychiatrist's call."],
          ["h", "Tell her she just needs to think positively and get out more", "She feels dismissed and stops coming.", "Advice is not treatment, and dismissing her makes her less likely to return."],
          ["a", "Say that tablets are for the psychiatrist to discuss, and that therapy is the plan for now", "She agrees, though she still wonders why.", "Right about roles; explaining why therapy suits mild depression helps her trust the plan."],
          ["p", "Tell her tablets are dangerous and that she should avoid them whatever happens", "Months later she needs them and refuses.", "This is untrue and could stop her taking help she may need later."],
        ],
      },
    ],
    concept: "Matching treatment to severity",
    point: "Mild depression often responds well to psychological therapy such as CBT. Medicine is discussed with the psychiatrist if needed. Review regularly.",
    errors: ["Saying tablets are always needed.", "Saying tablets are dangerous.", "Giving advice instead of treatment."],
    debrief: "Her question deserves a clear, honest answer within your role. For mild depression, psychological therapy is often the first step, and the psychiatrist has already suggested it. Explaining why helps her trust the plan. Review in a few weeks, and keep asking about mood and suicidal thoughts, since depression can deepen. If it does, the psychiatrist can discuss medicine with her.",
  }),

  rich("wy-t052", {
    setting: "You are a psychology trainee in a bipolar disorder clinic in Delhi, working with the psychiatrist.",
    present: "Arjun, 30, a musician, alone with you.",
    history: "He has bipolar disorder and has been well on lithium for a year. He had two manic episodes in the past, one with a police case for fighting. Last month he stopped lithium on his own for two weeks, then restarted.",
    collateral: "His girlfriend told the nurse, “When he stopped, he wrote songs all night and was not sleeping.”",
    observed: "He is calm and thoughtful, but sad when he talks about his music.",
    culture: "In his circle, people say great artists are 'a little mad', and he worries lithium has dulled his creativity.",
    beats: [
      {
        says: "“I miss the highs. My music was better then.”",
        hints: [
          "Think about why he might stop, and how to keep his reasons for staying well alive.",
          "Exploring what he misses, and weighing costs and benefits, builds his own reasons. Threats rarely work.",
          "The best choice explores what he misses, weighs the pros and cons, and plans with him and the psychiatrist.",
        ],
        choices: [
          ["b", "Explore what he misses, weigh the pros and cons, and plan together with the psychiatrist", "He agrees to continue and to watch for early signs.", "Exploring what he misses builds his own reasons, and the psychiatrist can review side effects."],
          ["p", "Tell him to stay on lithium or he will be admitted again, and leave it at that", "He nods, then stops again.", "Threats rarely work in the long run."],
          ["h", "Ignore it, since he is taking the lithium again and is well at the moment", "He stops again and relapses within months.", "Ignoring it raises relapse risk."],
          ["a", "Tell the psychiatrist he feels dulled, so that the dose or other options can be reviewed", "The psychiatrist reviews him; he feels heard.", "Raising it is right; exploring what he misses with him is the work you can do too."],
          ["h", "Tell him it is fine to stop lithium for a few weeks when he is writing music", "He becomes manic and is arrested again.", "Medicine changes are for the psychiatrist, and stopping lithium suddenly raises the risk of relapse."],
        ],
      },
    ],
    concept: "Ambivalence about mood stabilisers",
    point: "People often stop mood stabilisers because they miss the highs or feel dulled. Explore this openly, weigh pros and cons, and plan with the psychiatrist. Stopping lithium suddenly raises the risk of relapse.",
    errors: ["Threatening.", "Ignoring it.", "Agreeing to stop medicine."],
    debrief: "Missing the highs is a real loss for Arjun, and it deserves to be heard rather than argued with. His own history is the strongest evidence: two manic episodes, one with a police case, and nights without sleep when he stopped. Motivational work helps him weigh it in his own words. Feeling dulled is worth raising with the psychiatrist, who can review the dose or options. Stopping lithium suddenly carries a particular risk of relapse.",
  }),
];
