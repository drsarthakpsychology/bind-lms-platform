/**
 * The words of the part "What will I learn?" and the parts after it.
 * EVERY CLINICAL LINE HERE STANDS WORD FOR WORD in the content of this
 * repository (src/components/home/content.ts, the practice cases and the
 * reference); learn-words.test.ts looks each one up. New line: first there,
 * checked by Dr. Sarthak Dave, then here. Only short questions such as "What
 * do you ask?" are the page's own. No doses and nothing about self-harm.
 */
export type ModuleMore = { short: string; example: string; ask: string; answer: string };
export const MODULE_MORE: readonly ModuleMore[] = [
  { short: "First steps", example: "“Tell me what has brought you here today.” Open questions let the patient lead first.", ask: "“Whatever I say here stays here, right?” What do you tell him?", answer: "Say most things stay private, and explain the few times you would have to share. Clear limits at the start make later action feel fair." },
  { short: "Interview", example: "Pressured speech: Fast, loud and very hard to interrupt.", ask: "“Doctor, I have tension all the time.” What do you ask?", answer: "“When you say tension, what does it feel like, and when is it worst?” Asking for an example turns a vague word into a symptom." },
  { short: "Defences", example: "“My boss shouted at me, so I came home and yelled at my kids.” That is displacement.", ask: "“I don't have a drinking problem. I can stop whenever I want.” Which defence is it?", answer: "Denial." },
  { short: "Tests", example: "You want to test her cognition. Start with attention, such as months of the year backwards, then orientation and memory.", ask: "A boy of 9. He reads poorly but speaks well. What do you do?", answer: "Check vision and hearing, then arrange standardised reading assessment." },
  { short: "Anxiety", example: "“My heart races and I can't breathe. I thought I was dying.”", ask: "She describes worry. What do you ask?", answer: "Ask how the worry affects work, family, sleep and daily tasks. Impairment shapes diagnosis and plan." },
  { short: "Psychosis", example: "“I don't need sleep. I'm starting three businesses this week.”", ask: "“The government has put a chip in my teeth.” What do you do?", answer: "Ask how he knows, how sure he is, and how it affects what he does." },
  { short: "Medicines", example: "Shaking hands. Nerves, or lithium?", ask: "A patient on lithium says her hands have started shaking. What do you do?", answer: "It may be lithium. Tell the psychiatrist today. You never advise stopping." },
  { short: "Diagnosis", example: "Thyroid problems and other illnesses can look like depression or anxiety.", ask: "New patient. Low mood, poor sleep. Says he drinks “only a little” every night. What comes first?", answer: "Ask about the alcohol in detail first. Alcohol can cause or worsen low mood and poor sleep." },
  { short: "CBT and more", example: "A young woman with fear of dogs. Plan gradual exposure from pictures to real dogs.", ask: "He wants to avoid the metro until he feels better. What do you do?", answer: "Build a step-by-step plan to face the metro, starting small." },
  { short: "DBT and more", example: "Low mood and panic attacks. First, she finds her own reason to get better. Then small daily plans to restart her routine.", ask: "Three past depressions. He is well now and asks how to prevent relapse. What do you suggest?", answer: "Suggest mindfulness-based cognitive therapy. MBCT reduces relapse in people with recurrent depression." },
  { short: "Personality", example: "“Everyone leaves me in the end. So I leave first.”", ask: "His wife says he has an anger problem. What do you ask?", answer: "Ask about triggers, alcohol, mood, sleep and what happens when he is angry." },
  { short: "Families", example: "Parents and teen fight constantly. Offer family sessions to work on communication.", ask: "The family speaks for the patient. What do you do?", answer: "Hear both sides. Keep the patient at the centre. Protect what the patient told you in confidence." },
  { short: "Memory", example: "“Papa was fine last week. Now he doesn't know where he is.”", ask: "A 74-year-old has been suddenly confused for three days. What do you do?", answer: "Get medical help now: it may be delirium. It is a medical emergency until ruled out." },
  { short: "Children", example: "“The school calls every week. He just can't sit still.”", ask: "Mira, 8, stomach aches. Her mother says she worries a lot. What do you do?", answer: "Use drawings or simple words to ask Mira what worries her. Children can tell you with the right tools." },
  { short: "Trauma", example: "“I see the accident again every night. I don't take that road any more.”", ask: "“I don't want to talk about the accident today.” What do you do?", answer: "Respect that, focus on safety and coping today, and explain you'll go at her pace." },
  { short: "Reports", example: "For your supervisor: Describe presenting, predisposing, precipitating, perpetuating and protective factors.", ask: "You are writing to a psychiatrist. What goes in?", answer: "Say what you have seen, the risk, what you have tried, and your clear question. Clear referrals get clear help." },
  { short: "All ages", example: "Her family thinks it is normal ageing. Explain that depression is treatable at any age.", ask: "A man of 75. He is low and says his memory is poor. What do you do?", answer: "Assess mood and cognition, review medicines and ask about physical health." },
  { short: "Law", example: "The court asks whether Mr Verma is fit to stand trial.", ask: "What is fitness to stand trial mainly about?", answer: "Understanding the charges and process, and instructing a lawyer." },
];

/**
 * How much there is in the app. Counted from the content itself: counts.test.ts
 * fails when one of these is no longer true. They stand here as numbers because
 * the content is far too big to load for a homepage.
 */
export const COUNTS = { disorders: 82, medicines: 67, cases: 80 } as const;

/** What is asked on the shelf, where the syllabus asks something that needs more room. */
export const ASK_INSTEAD: Record<string, string> = { Depression: "“What are the things you used to enjoy, and when did you last do any of them?”" };

/** Low mood after losing a job: the case of JOURNEY and CASE_SHEET, as a conversation, a draft and its correction. */
export const CASE_STEPS = [
  { title: "Your first question", talk: [["You", "Tell me what has brought you here today."], ["He", "I feel tired all the time. Nothing feels interesting any more."]] },
  { title: "You listen", text: "Gradual onset after losing his job. Worse in the mornings. No past episodes of elated mood." },
  { title: "You look", text: "Affect depressed and restricted. Hopelessness. Insight present." },
  { title: "You check what else it could be", talk: [["You", "Was there a time you needed very little sleep but felt full of energy?"]], text: "Bipolar episodes? Alcohol? Thyroid? Medicines hiding symptoms?" },
  { title: "Your group writes a plan", text: "Diagnose depression. Start CBT for depression." },
  { title: "The psychiatrist corrects it", text: "Single episode depressive disorder, moderate. Small daily plans first, then CBT for negative thinking. Thyroid problems can look like depression: ask for a medical check. Follow-up in one week." },
] as const satisfies readonly { title: string; talk?: readonly (readonly [string, string])[]; text?: string }[];

export const APP_SCREENS = [
  { file: "today", title: "Today", text: "What is next, and where", alt: "The first page of our app: the next patient session tomorrow at 5 pm, and 3 of 8 cases done." },
  { file: "clinic", title: "Clinic", text: "Your cases and your days, in person", alt: "The page Clinic: eight blocks for eight cases, three of them blue, and a calendar." },
  { file: "practise", title: "Practise", text: "A new invented patient every day", alt: "The page Practise: a daily case, and games like Guess from clues and Patient decisions." },
  { file: "medicine", title: "Medicines", text: `All ${COUNTS.medicines}, in simple words`, alt: "The page of one medicine, explained in simple words." },
] as const;

/** From the practice cases of the app (sc-ocd-1), with three of its answers. */
export const TRY = {
  who: "She has had contamination fears for three years. You agreed an exposure plan last week.",
  says: "“Can you just tell me my hands are clean? Please, just say it once.”",
  ask: "What do you do?",
  answers: [
    { text: "“Yes, your hands are clean. You can relax now.”", good: false, then: "Instant relief, then she asks again in five minutes. Reassurance feeds the doubt and keeps OCD going." },
    { text: "Gently explain that reassurance feeds OCD, and stay with her anxiety together", good: true, then: "Her anxiety rises, then often settles. She learns it passes without the ritual." },
    { text: "Ignore the question and carry on talking about her week at school", good: false, then: "No reassurance is given, but she feels unheard and anxious. Not reassuring is right, but without an explanation she feels dismissed." },
  ],
} as const;
