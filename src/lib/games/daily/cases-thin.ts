import { k } from "./build";
import type { DailyCase, GuideHints } from "./types";

/**
 * Daily cases dc-080 on, weighted to the chapters that had fewest cases
 * (personality, bipolar, anxiety, then eating, sleep, disruptive,
 * dissociative, elimination and others). Their openings and hints are
 * below, registered in ./openings.ts.
 */
export const CASES_THIN: DailyCase[] = [
  // ── Personality ─────────────────────────────────────────────────────────
  k("dc-080", 2, "paranoid-pd", "Kanpur · outpatient clinic", [
    "Mr Saxena, 46, a government clerk, comes after his third transfer request was refused.",
    "He says colleagues have been plotting against him for years and his boss praised him only to trap him.",
    "He reads hidden insults in office circulars and still holds a grudge over a joke made eight years ago.",
    "He checks his wife's phone because he doubts her loyalty, though he has no evidence.",
    "His beliefs shift with each new slight; he has never heard voices and his work is accurate.",
    "His brother says he has 'always been this way, since college'.",
  ], [
    ["mse", "Thought and perception", "Suspicious, guarded, no fixed delusion held against all evidence, no hallucinations, no thought disorder."],
    ["collateral", "Ask his brother", "'Even as a boy he thought friends were laughing at him. He never trusted anyone fully.'"],
    ["scale", "A personality interview", "Meets several criteria for a long-standing suspicious pattern; nothing pointing to odd beliefs or magical thinking."],
  ], [
    ["delusional", "His suspicions are a general style that bends with events, not one fixed false belief."],
    ["schizophrenia", "No hallucinations, disorganisation or decline across 6 months."],
    ["schizotypal-pd", "No odd beliefs, magical thinking or unusual perceptions."],
  ], "Is the suspicion a lifelong style, or one fixed belief?",
  "Paranoid personality disorder is a pervasive pattern from early adulthood of distrust and suspicion, needing at least four of seven features such as suspecting exploitation, doubting loyalty, reading hidden meanings and bearing grudges. It is not diagnosed if it occurs only during a psychotic illness. Build trust with honesty and consistency; arguing about each suspicion does not help.",
  "Tell lifelong suspiciousness from a delusion.", "core", ["DSM-5-TR paranoid personality disorder criteria A and B"]),
  k("dc-081", 2, "schizoid-pd", "Bengaluru · company counsellor", [
    "Vinay, 32, a database engineer, is sent by HR after refusing a team-lead post.",
    "He says he simply prefers working alone and has no wish for friends or a partner.",
    "He spends weekends on solo cycling trips and coding; few things give him pleasure.",
    "Praise and criticism leave him unmoved; colleagues call him cold.",
    "He has no odd beliefs, no unusual experiences and no fear of being judged.",
    "His mother says he was a quiet, self-contained child but talked and played normally.",
  ], [
    ["mse", "Mood and thought", "Flat, polite, detached; mood not low; no odd beliefs or perceptual changes."],
    ["collateral", "Ask his mother", "'He spoke on time, pointed at things, played with cousins. He just never needed people.'"],
    ["scale", "A depression rating scale", "Score in the normal range."],
  ], [
    ["avoidant-pd", "He does not want closeness and fear plays no part; avoidant people want relationships but fear rejection."],
    ["autism", "Early social communication and play were normal and he has no restricted, repetitive patterns."],
    ["schizotypal-pd", "No odd beliefs, magical thinking or perceptual oddities."],
  ], "Does he want relationships and fear them, or not want them at all?",
  "Schizoid personality disorder is a pervasive pattern from early adulthood of detachment from relationships and a narrow range of emotion, with at least four of seven features such as choosing solitary activities and indifference to praise or criticism. Unlike avoidant personality disorder there is no wish for closeness. People rarely seek help for it; respect their wish for distance and focus on goals they value.",
  "Separate detachment by choice from fear of rejection.", "core", ["DSM-5-TR schizoid personality disorder criteria"]),
  k("dc-082", 3, "schizotypal-pd", "Ujjain · psychology OPD", [
    "Gopal, 27, lives alone above his father's shop and is brought by his sister.",
    "He believes he can feel what people are thinking when they pass his shop.",
    "He says a shadow presence sometimes stands near him, but knows it may not be real.",
    "He dresses in mismatched layers, speaks in vague, roundabout sentences and has no close friends.",
    "His social unease does not fade even with neighbours he has known for years.",
    "These ways go back to his teens; he has never had a spell of fixed false beliefs or lost touch completely.",
  ], [
    ["mse", "Thought and perception", "Odd, overelaborate speech; ideas of reference; magical thinking; illusions with insight; no fixed delusions."],
    ["collateral", "Ask his sister", "'He has been strange since Class 9. Not worse, not better. He does his work in the shop.'"],
    ["lab", "Urine drug screen", "Negative."],
  ], [
    ["schizophrenia", "Beliefs are not fixed and there are no true hallucinations or decline over months."],
    ["schizoid-pd", "Schizoid people are detached but have no odd beliefs or perceptual experiences."],
    ["paranoid-pd", "He has more than suspicion: magical thinking, odd speech and unusual perceptions."],
  ], "Are the odd beliefs held firmly, and how long have they lasted?",
  "Schizotypal personality disorder is a pervasive pattern from early adulthood of discomfort in close relationships with odd beliefs, unusual perceptions, odd speech and eccentric behaviour, needing five of nine features. Beliefs are not fixed and insight is usually kept. ICD-11 places schizotypal disorder in the schizophrenia spectrum. A small share go on to schizophrenia, so follow up.",
  "Recognise the odd but not psychotic pattern.", "clin", ["DSM-5-TR schizotypal personality disorder criteria"]),
  k("dc-083", 2, "histrionic-pd", "Mumbai · private practice", [
    "Riya, 30, an events manager, comes because 'nobody takes my feelings seriously'.",
    "She arrives in striking clothes and describes every event as the best or the worst ever.",
    "When others hold the attention at a party she feels low and starts crying loudly.",
    "She flirts with her manager and others in ways that make colleagues uneasy.",
    "After one session she calls the counsellor her closest friend.",
    "She has no self-harm, no lasting emptiness and no fear of being abandoned.",
  ], [
    ["mse", "Speech and affect", "Dramatic, impressionistic speech short on detail; feelings shift quickly and look shallow."],
    ["collateral", "Ask her sister", "'Since school she has needed to be the centre. If not, there is a scene.'"],
    ["scale", "A mood rating scale", "Mild distress; no depressive episode."],
  ], [
    ["borderline-pd", "No self-harm, chronic emptiness or frantic fear of abandonment."],
    ["narcissistic-pd", "She seeks any attention, not admiration for being superior."],
    ["bipolar-2", "Her style is lifelong, not episodes of raised mood lasting days."],
  ], "Is the attention seeking lifelong, and what is missing compared with other dramatic patterns?",
  "Histrionic personality disorder is a pervasive pattern from early adulthood of excessive emotion and attention seeking, needing five of eight features such as discomfort when not the centre, seductive behaviour, shallow shifting emotion, dramatic impressionistic speech and seeing relationships as closer than they are. Check against criteria, not stereotypes about women.",
  "Tell the attention-seeking pattern from borderline and narcissistic patterns.", "core", ["DSM-5-TR histrionic personality disorder criteria"]),
  k("dc-084", 3, "narcissistic-pd", "Gurugram · couples clinic", [
    "Mr Malhotra, 41, a sales director, comes only because his wife threatens to leave.",
    "He says he is 'too talented for his company' and should be meeting ministers.",
    "He expects special treatment at restaurants and becomes enraged if made to wait.",
    "He takes credit for juniors' work and seems puzzled when his wife cries.",
    "Under criticism he becomes cold, then sulks for days.",
    "There have been no periods of little sleep, racing ideas or overspending; this has been his manner since his twenties.",
  ], [
    ["collateral", "Ask his wife", "'Everything is about him. When I was in hospital he complained the food at home was bad.'"],
    ["mse", "Mood and thought", "Euthymic, grandiose in tone but not delusional, dismissive; speech normal in rate."],
    ["scale", "A mood rating scale", "No manic or hypomanic symptoms."],
  ], [
    ["bipolar-1", "No episodes of raised mood, less sleep or racing thoughts; the grandiosity is constant."],
    ["antisocial-pd", "No law-breaking, deceit for profit or history of conduct problems."],
    ["histrionic-pd", "He wants admiration for superiority, not simply attention."],
  ], "Is the grandiosity constant or episodic, and does he feel for others?",
  "Narcissistic personality disorder is a pervasive pattern from early adulthood of grandiosity, need for admiration and lack of empathy, with five of nine features such as entitlement, exploiting others, envy and arrogance. Self-esteem underneath is often fragile, so criticism brings rage or shame. Grandiosity in hypomania comes in episodes with sleep and energy change.",
  "Tell lasting grandiosity from an episode of raised mood.", "core", ["DSM-5-TR narcissistic personality disorder criteria"]),
  k("dc-085", 2, "dependent-pd", "Surat · counselling centre", [
    "Kavita, 35, a homemaker, comes after her mother, who made most of her decisions, moved abroad.",
    "She calls her mother several times a day to ask what to cook and what to wear.",
    "She lets her husband decide her friends and money and never disagrees in case he withdraws support.",
    "She volunteers for unpleasant chores to be looked after.",
    "When a relationship in college ended, she was with someone new within two weeks.",
    "This has been her way since her teens; she has no panic in public places.",
  ], [
    ["collateral", "Ask her husband", "'She cannot choose a sari without asking. It was the same before marriage, her mother said.'"],
    ["mse", "Mood", "Anxious and tearful since her mother left; no depressive episode."],
    ["scale", "A depression rating scale", "Mild."],
  ], [
    ["avoidant-pd", "She seeks care and closeness; avoidant people withdraw from contact for fear of rejection."],
    ["borderline-pd", "She submits when afraid of loss rather than raging, and has no self-harm or emptiness."],
    ["agoraphobia", "She needs others for decisions, not to face feared places."],
  ], "What does she fear most, and how long has she leaned on others?",
  "Dependent personality disorder is a pervasive, excessive need to be taken care of, from early adulthood, with five of eight features such as needing advice for everyday decisions, letting others take responsibility, not disagreeing and urgently seeking a new relationship when one ends. In Indian families, respect for elders is normal; the pattern must go beyond cultural norms and cause harm. Screen for abuse.",
  "Recognise excessive dependence beyond cultural norms.", "core", ["DSM-5-TR dependent personality disorder criteria"]),
  k("dc-086", 2, "borderline-pd", "Pune · college counselling", [
    "Sneha, 20, a commerce student, is brought after cutting her forearm when her boyfriend did not reply for an hour.",
    "She says she idealised him at first and now calls him a monster, sometimes the same day.",
    "Her mood swings from rage to despair within hours, often after small slights.",
    "She describes feeling empty inside and not knowing who she really is.",
    "She binge spends online and has had several sudden breakups and makeups.",
    "These patterns began in her mid-teens; she has never had days of raised energy with little sleep.",
  ], [
    ["mse", "Mood and thought", "Labile affect, chronic emptiness, passive death wishes, no psychosis."],
    ["collateral", "Ask her roommate", "'She texts him fifty times if he is late. Then she is fine, then she cuts.'"],
    ["scale", "A mood rating scale", "No hypomanic episodes on careful history."],
  ], [
    ["bipolar-2", "Mood shifts last hours and follow relationship events, not days-long episodes."],
    ["histrionic-pd", "She self-harms and feels empty and terrified of abandonment, beyond attention seeking."],
    ["mdd", "Low mood is brief and reactive rather than a two-week episode."],
  ], "How long do the mood shifts last, and what sets them off?",
  "Borderline personality disorder is a pervasive pattern of unstable relationships, self-image and emotion with marked impulsivity, needing five of nine features: frantic efforts to avoid abandonment, idealising then devaluing, identity disturbance, impulsivity, recurrent self-harm or suicidal behaviour, reactive mood lasting hours, emptiness, intense anger and stress-related paranoia or dissociation. DBT and mentalisation-based therapy work best.",
  "Use mood shift length to tell borderline patterns from bipolar disorder.", "core", ["DSM-5-TR borderline personality disorder criteria"]),
  k("dc-087", 2, "ocpd", "Chennai · family therapy", [
    "Mr Raghavan, 52, an accounts officer, is brought by his wife and son.",
    "He redoes chores his family has done because they are not 'correct' and makes detailed household lists.",
    "His office reports are always late because he rewrites them until perfect.",
    "He will not let anyone else handle bills and refuses to throw away old, broken appliances.",
    "He feels his way is right and is upset only by others' carelessness.",
    "He has no unwanted intrusive thoughts and no rituals he tries to resist.",
  ], [
    ["mse", "Thought", "Rigid, detailed, sure of his rules; no obsessions experienced as unwanted."],
    ["collateral", "Ask his son", "'We cannot go on holiday unless every hour is planned. He has always been like this.'"],
    ["scale", "An obsessions and compulsions rating scale", "Very low."],
  ], [
    ["ocd", "His traits feel right to him; he has no unwanted obsessions or resisted compulsions."],
    ["hoarding", "Keeping a few broken items is part of rigidity; his home is not cluttered to the point of unusable rooms."],
    ["gad", "He is not a worrier about many things; he is rigid and controlling."],
  ], "Do his rules feel unwanted to him, or right?",
  "Obsessive-compulsive personality disorder is a pervasive pattern from early adulthood of perfectionism, orderliness and control at the cost of flexibility, with four of eight features such as preoccupation with lists and details, perfectionism that stops tasks finishing, overwork, rigid morals, inability to discard worn-out objects, reluctance to delegate, miserliness and stubbornness. The traits are ego-syntonic, unlike OCD.",
  "Tell ego-syntonic perfectionism from OCD.", "core", ["DSM-5-TR obsessive-compulsive personality disorder criteria"]),
  // ── Bipolar ─────────────────────────────────────────────────────────────
  k("dc-088", 2, "bipolar-2", "Hyderabad · psychiatry OPD", [
    "Pooja, 26, a software tester, comes with her third episode of depression in four years.",
    "This time she has had two weeks of low mood, guilt, poor sleep and thoughts that life is pointless.",
    "Her sister mentions a spell last year when Pooja slept four hours a night for five days and felt brilliant.",
    "During that spell she redecorated the flat overnight and talked fast, but still went to work.",
    "Nobody needed to take her to hospital and she had no strange beliefs.",
    "She did not take any drugs or new medicines at the time.",
  ], [
    ["collateral", "Ask her sister", "'Five days she was flying. Then it stopped by itself. We thought she was just happy.'"],
    ["scale", "A depression rating scale", "Moderate to severe."],
    ["lab", "Thyroid tests", "Normal."],
  ], [
    ["mdd", "A past spell of raised mood with less sleep for five days rules out unipolar depression."],
    ["bipolar-1", "The high lasted five days without marked impairment, admission or psychosis: hypomania, not mania."],
    ["cyclothymic", "She has had full depressive and hypomanic episodes, not just milder symptoms."],
  ], "Was there ever a high, and how severe was it?",
  "Bipolar II disorder needs at least one hypomanic episode (four or more days, a clear change seen by others, without marked impairment or psychosis) and at least one major depressive episode, and never mania. Hypomania is often missed because it feels good, so always ask family. An antidepressant alone can trigger switching.",
  "Ask family about past highs before calling depression unipolar.", "core", ["DSM-5-TR bipolar II disorder criteria"]),
  k("dc-089", 2, "bipolar-1", "Jaipur · emergency", [
    "Arjun, 23, a final-year law student, is brought by friends at 2 a.m.",
    "For eight days he has slept two hours a night and says he will become Chief Justice within a year.",
    "He has spent his semester fees on gifts and talks so fast it is hard to follow.",
    "He started three businesses this week and is irritable when interrupted.",
    "He has not used any drugs; a urine screen is clear.",
    "His father had a similar illness and takes lithium.",
  ], [
    ["mse", "Mood and thought", "Elated and irritable, pressured speech, flight of ideas, grandiose ideas, no hallucinations."],
    ["lab", "Urine drug screen and thyroid", "Both normal."],
    ["scale", "A mania rating scale", "Severe range."],
  ], [
    ["bipolar-2", "Eight days with marked impairment: fees spent and brought to emergency at night: this is mania, not hypomania."],
    ["substance-bipolar", "No drugs or medicines started; the urine screen is clear."],
    ["schizoaffective", "No psychosis outside the mood episode."],
  ], "How long, and how much has it harmed his life?",
  "A manic episode is at least one week (any length if admitted) of raised or irritable mood with increased energy or activity, plus three symptoms (four if only irritable), with marked impairment, admission or psychosis. One manic episode is enough for bipolar I disorder. Lithium is first line for long-term prevention; family history supports the diagnosis.",
  "Tell mania from hypomania by length and impairment.", "core", ["DSM-5-TR manic episode and bipolar I disorder criteria"]),
  k("dc-090", 2, "cyclothymic", "Kochi · college counselling", [
    "Ann, 19, a design student, says her moods 'flip like a switch' and have done since Class 10.",
    "For a few days she feels creative and chatty and needs less sleep, but never so much that friends worry.",
    "Then come several days of feeling flat and tired, short of a full depressive episode.",
    "She has not had two months free of these swings in the last two years.",
    "Her grades swing with her moods; she has never been admitted or had a full episode.",
    "She drinks socially but not during swings; thyroid tests are normal.",
  ], [
    ["collateral", "Ask her mother", "'Up and down since she was 16. Never very bad, never very good for long.'"],
    ["scale", "A mood diary for two months", "Many short ups and downs; none meet full episode criteria."],
    ["lab", "Thyroid tests", "Normal."],
  ], [
    ["bipolar-2", "She has never had a full hypomanic episode with a full major depressive episode."],
    ["borderline-pd", "Her shifts are not triggered by relationships and she has no self-harm or emptiness."],
    ["pdd", "She also has periods of raised mood, not just low mood."],
  ], "Have the swings ever reached a full episode, and for how long have they gone on?",
  "Cyclothymic disorder is at least two years (one in children and teens) of many periods with hypomanic symptoms and many with depressive symptoms, present at least half the time, never symptom-free for more than two months and never meeting criteria for a full episode. It raises the risk of later bipolar I or II disorder.",
  "Recognise long-term mood swings below episode level.", "core", ["DSM-5-TR cyclothymic disorder criteria"]),
  k("dc-091", 3, "substance-bipolar", "Lucknow · medical ward", [
    "Mr Rizvi, 58, admitted for a flare of asthma, is reported by nurses to be 'not himself'.",
    "He started high-dose prednisolone five days ago.",
    "Since then he sleeps two hours a night, talks loudly and plans to buy three new shops.",
    "He has never had a spell like this before and has no family history of mood illness.",
    "He is fully oriented and his attention is good on testing.",
    "His blood sugar is mildly raised; other tests are normal.",
  ], [
    ["mse", "Mood and cognition", "Elated, pressured speech, grandiose plans; oriented, attention intact."],
    ["lab", "Medicine chart", "Prednisolone 60 mg daily started on admission."],
    ["collateral", "Ask his son", "'Papa is a quiet man. This started after the new tablets.'"],
  ], [
    ["bipolar-1", "The high began within days of a steroid known to cause it, with no earlier mood history."],
    ["delirium", "Attention and orientation are intact and do not fluctuate."],
    ["bipolar-medical", "Asthma itself does not cause mania; the medicine does."],
  ], "What started just before the change in mood?",
  "A substance or medication-induced bipolar disorder is raised or irritable mood and energy that starts during or soon after exposure to a substance able to cause it, such as corticosteroids, and is not better explained by an independent bipolar disorder. Reduce the steroid if the physician agrees and treat the symptoms short term. Mania that persists well beyond the drug's effect suggests true bipolar disorder.",
  "Link new mania to a recently started medicine.", "clin", ["DSM-5-TR substance/medication-induced bipolar and related disorder"]),
  k("dc-092", 3, "bipolar-medical", "Guwahati · medicine OPD", [
    "Nisha, 34, is brought by her husband for two weeks of restlessness and fast talk.",
    "She sleeps three hours, has lost 4 kg and is irritable and full of plans.",
    "She has fine tremor, sweats a lot and her heart races at rest.",
    "She has never had mood problems, takes no medicines and uses no substances.",
    "Her neck looks fuller than usual.",
    "Her attention and memory are normal.",
  ], [
    ["lab", "Thyroid tests", "Very low TSH with raised free T4."],
    ["mse", "Mood and thought", "Irritable, elevated, pressured speech, no psychosis; cognition intact."],
    ["collateral", "Ask her husband", "'She feels hot all the time, even in winter.'"],
  ], [
    ["bipolar-1", "The mood change is the direct effect of an overactive thyroid, with no earlier mood history."],
    ["anxiety-medical", "Her picture is raised mood and energy with grandiose plans, not anxiety."],
    ["substance-bipolar", "She takes no medicines and uses no substances."],
  ], "Look at the body signs: what could drive this?",
  "Bipolar and related disorder due to another medical condition is a distinct period of raised or irritable mood and energy shown to be the direct effect of a medical illness, such as hyperthyroidism, a brain tumour or multiple sclerosis. Weight loss, tremor, sweating and fast pulse point to the thyroid. Treat the medical cause; mood often settles with it.",
  "Check the body before calling a first high bipolar disorder.", "clin", ["DSM-5-TR bipolar and related disorder due to another medical condition"]),
  // ── Anxiety ─────────────────────────────────────────────────────────────
  k("dc-093", 1, "specific-phobia", "Nagpur · school counsellor", [
    "Aman, 12, faints at the school vaccination drive and refuses to go back.",
    "He has avoided blood tests since age 7 and covers his eyes during films with injuries.",
    "At the sight of a needle his heart first races, then he becomes pale and faints.",
    "He has no fear of school itself, crowds or being judged.",
    "Missing vaccinations has worried his paediatrician.",
    "The fear has lasted more than a year and happens every time.",
  ], [
    ["collateral", "Ask his mother", "'Even a cut on his sister's finger makes him go white.'"],
    ["mse", "Mood and anxiety", "Calm unless injections are mentioned, then visibly anxious."],
    ["scale", "A fear rating scale", "High only for blood, injury and injection items."],
  ], [
    ["separation-anxiety", "He has no fear of leaving his parents."],
    ["panic", "Fear comes only with one trigger, not out of the blue."],
    ["social-anxiety", "He does not fear being judged; he fears the needle."],
  ], "Is the fear tied to one trigger, and what happens to his blood pressure?",
  "Specific phobia is marked fear of one object or situation that almost always provokes immediate fear and is avoided or endured, out of proportion to the danger, typically for six months or more. The blood-injection-injury type is unique: a brief rise then a sudden fall in heart rate and blood pressure, so people faint. Applied tension, tensing big muscles, prevents fainting during exposure.",
  "Recognise the fainting type of phobia and its treatment.", "core", ["DSM-5-TR specific phobia, blood-injection-injury type"]),
  k("dc-094", 2, "panic", "Delhi · cardiology referral", [
    "Mr Arora, 38, a bank manager, has been to emergency four times in two months for 'heart attacks'.",
    "Each time, out of nowhere, his heart pounds, he sweats, shakes and fears he will die; it peaks in ten minutes.",
    "ECG, echo and blood tests have all been normal.",
    "He now worries daily about the next attack and has stopped going to the gym.",
    "Attacks happen at home and at work, not just in crowds or meetings.",
    "He drinks two cups of tea a day and uses no other stimulants.",
  ], [
    ["lab", "Heart and thyroid tests", "ECG, echo, troponin and thyroid all normal."],
    ["scale", "An anxiety severity scale", "Moderate, with high fear of body sensations."],
    ["mse", "Anxiety", "Hypervigilant to his pulse; no low mood."],
  ], [
    ["agoraphobia", "He avoids exercise, not places where escape is hard."],
    ["illness-anxiety", "His fear follows sudden attacks rather than coming first on its own."],
    ["anxiety-medical", "Heart and thyroid tests are normal."],
  ], "Are the attacks expected or unexpected, and what has he changed since?",
  "Panic disorder is recurrent unexpected panic attacks with at least one month of worry about more attacks or a change in behaviour to avoid them. Rule out heart, lung and thyroid causes first, especially for a first attack in middle age. CBT with interoceptive exposure teaches that the sensations are safe. Avoid long-term benzodiazepines.",
  "Diagnose panic after medical causes are excluded.", "core", ["DSM-5-TR panic disorder criteria"]),
  k("dc-095", 2, "social-anxiety", "Indore · college counselling", [
    "Shruti, 19, has not attended practical sessions for a month.",
    "She fears that when she speaks in class her voice will shake and others will laugh.",
    "She eats lunch alone in the library to avoid being watched in the canteen.",
    "Before a viva she cannot sleep and blushes deeply when answering.",
    "With close friends at home she talks easily and laughs.",
    "The fear has been there since Class 9 and is getting in the way of her degree.",
  ], [
    ["mse", "Anxiety", "Anxious, avoids eye contact, social skills present."],
    ["scale", "A social anxiety scale", "High."],
    ["collateral", "Ask her friend", "'She is funny with us. In class she freezes.'"],
  ], [
    ["avoidant-pd", "Her fear is limited to being watched and judged; she has close friendships and no broad sense of inadequacy."],
    ["autism", "Her social skills are good when not being judged."],
    ["panic", "Her anxiety comes only in social situations where she feels watched."],
  ], "What exactly does she fear will happen when people watch her?",
  "Social anxiety disorder is marked fear of social situations where one may be judged, especially fear of showing anxiety and being humiliated. Situations are avoided or endured with intense fear, out of proportion, typically for six months or more. Specify performance only if limited to speaking or performing. CBT is first line; an SSRI if needed.",
  "Recognise fear of judgement as the core of social anxiety.", "core", ["DSM-5-TR social anxiety disorder criteria"]),
  k("dc-096", 2, "gad", "Ahmedabad · physician referral", [
    "Mrs Desai, 44, comes with headaches, a tight neck and poor sleep for over a year.",
    "She worries every day about her son's exams, her husband's driving, money and her mother's health.",
    "She knows she worries too much but cannot stop; the topic changes but the worry does not.",
    "She feels on edge, tires easily and snaps at her family.",
    "She has no sudden attacks, no rituals and her mood is not mainly low.",
    "Her thyroid tests are normal and she drinks one cup of tea a day.",
  ], [
    ["scale", "An anxiety rating scale", "Moderate."],
    ["lab", "Thyroid tests", "Normal."],
    ["mse", "Mood and anxiety", "Anxious, tense, worried about many topics; mood not low."],
  ], [
    ["panic", "No sudden, peaking attacks."],
    ["ocd", "Her worries are about real-life matters, with no rituals."],
    ["mdd", "Mood and interest are kept."],
  ], "Is the worry about one thing, or many, and for how long?",
  "Generalised anxiety disorder is excessive worry about many everyday things, hard to control, more days than not for at least six months, with three of six symptoms: restlessness, fatigue, poor concentration, irritability, muscle tension and poor sleep. In India it often presents as headaches and body pain to physicians. CBT or applied relaxation first; an SSRI if needed.",
  "Recognise worry about many things as the core of GAD.", "core", ["DSM-5-TR generalized anxiety disorder criteria"]),
  k("dc-097", 3, "anxiety-medical", "Shillong · medicine OPD", [
    "Mrs Kharkongor, 49, has had episodes of pounding headache, sweating and racing heart for three months.",
    "During episodes her blood pressure has been measured at 210/120.",
    "Between episodes she feels well and her pressure is normal.",
    "Episodes come without warning, even in sleep, and she feels terrified during them.",
    "She has lost weight and has a tremor during attacks.",
    "She has never had anxiety before and takes no stimulants.",
  ], [
    ["lab", "Urine metanephrines", "Markedly raised."],
    ["mse", "Anxiety", "Anxious about the episodes; no worry otherwise; mood normal."],
    ["collateral", "Ask her daughter", "'Her face goes white, not red, and she shakes. Then it passes.'"],
  ], [
    ["panic", "Episodes come with very high blood pressure and a raised urine test: a medical cause."],
    ["gad", "She does not worry between episodes."],
    ["illness-anxiety", "She has real, measured signs, not fear without symptoms."],
  ], "What do the blood pressure and tests during episodes suggest?",
  "Anxiety disorder due to another medical condition is panic or anxiety shown by history, examination or tests to be the direct effect of a medical illness. A phaeochromocytoma causes attacks of headache, sweating, racing heart and very high blood pressure. Other causes include hyperthyroidism, arrhythmias and low blood sugar. First attacks in midlife with abnormal signs need medical work-up.",
  "Look for a medical cause when panic comes with abnormal signs.", "clin", ["DSM-5-TR anxiety disorder due to another medical condition"]),
  // ── Eating ──────────────────────────────────────────────────────────────
  k("dc-098", 2, "binge-eating", "Bengaluru · weight clinic", [
    "Rohit, 31, a call-centre worker, seeks help for weight gain.",
    "Two or three nights a week for six months, he eats a whole family pack of biscuits and chips quickly, alone.",
    "He cannot stop once he starts and eats until painfully full, even when not hungry.",
    "Afterwards he feels disgusted with himself.",
    "He never vomits, uses no laxatives and does not fast or over-exercise.",
    "His BMI is 32 and blood sugar is borderline high.",
  ], [
    ["scale", "An eating disorder questionnaire", "Frequent binges with loss of control; no compensation."],
    ["lab", "Blood sugar", "Borderline high."],
    ["mse", "Mood", "Mildly low and ashamed; no depressive episode."],
  ], [
    ["bulimia", "He has no regular vomiting, laxatives, fasting or over-exercise."],
    ["mdd", "His overeating comes in discrete binges with loss of control, not general appetite change from low mood."],
    ["anorexia", "His weight is high, not significantly low."],
  ], "What does he do after the binges?",
  "Binge-eating disorder is recurrent binges, eating a large amount in a short time with loss of control, at least once a week for three months, with marked distress and three of five features (eating fast, until uncomfortably full, when not hungry, alone from embarrassment, disgusted after), and no regular compensation. CBT for eating disorders works; manage weight and sugar alongside.",
  "Tell binge eating from bulimia by the absence of compensation.", "core", ["DSM-5-TR binge-eating disorder criteria"]),
  k("dc-099", 1, "pica", "Varanasi · paediatric OPD", [
    "Munni, 5, is brought for poor appetite and tiredness.",
    "Her mother says she eats mud from the courtyard and chalk from her brother's slate most days.",
    "This has gone on for about four months.",
    "Her haemoglobin is low and stool tests show worms.",
    "She speaks and plays normally for her age.",
    "Nobody in the family eats mud as a custom.",
  ], [
    ["lab", "Blood count and iron", "Haemoglobin 8.1; low ferritin."],
    ["collateral", "Ask her mother", "'Every day she eats the mud near the tulsi pot. I scold her but she hides.'"],
    ["scale", "A developmental screen", "Normal for age."],
  ], [
    ["arfid", "She eats non-food things; ARFID restricts food."],
    ["idd", "Development is normal for age."],
    ["autism", "Normal speech and play; no repetitive behaviour."],
  ], "What is she eating, and is it normal for her age and culture?",
  "Pica is eating non-nutritive, non-food things for at least one month, inappropriate to developmental level (usually not before age 2) and not a cultural practice. It is linked with iron deficiency, worms and lead exposure. Check blood count, iron and stool, treat the deficiency and worms, and supervise with behaviour support.",
  "Recognise pica and look for anaemia and worms.", "core", ["DSM-5-TR pica criteria"]),
  k("dc-100", 3, "anorexia", "Mumbai · sports medicine", [
    "Karan, 17, a state-level swimmer, is referred for fatigue and a slow pulse.",
    "Over eight months he has cut out rice, roti and oil to look 'lean and cut'.",
    "His BMI has fallen to 15.8 and he still says his stomach is 'flabby'.",
    "He swims extra laps after meals and panics at the idea of gaining a kilogram.",
    "He denies that his low weight is a problem.",
    "He does not binge or vomit.",
  ], [
    ["lab", "Pulse, ECG and blood tests", "Pulse 44; potassium normal; phosphate low."],
    ["scale", "An eating disorder questionnaire", "High on restraint and shape concern."],
    ["collateral", "Ask his coach", "'He was our best swimmer. Now he faints in practice but says he is fat.'"],
  ], [
    ["arfid", "He restricts because of shape and fear of weight gain, not texture or fear of choking."],
    ["bdd", "His concern is about weight and fatness, which an eating disorder better explains."],
    ["mdd", "His appetite loss is deliberate restriction with fear of weight gain."],
  ], "Why is he not eating, and what does he think of his body?",
  "Anorexia nervosa is restricted intake leading to significantly low weight, intense fear of weight gain or behaviour that stops it, and disturbed body image or denial of how serious the low weight is. It occurs in boys and men too, often in sport. In adults a BMI of 15 to 15.99 is severe; at 17, BMI-for-age percentiles guide severity. A pulse of 44, fainting and low phosphate need urgent medical review and usually admission; restart eating under medical care to avoid refeeding syndrome, then family-based treatment.",
  "Recognise anorexia in a young man in sport.", "clin", ["DSM-5-TR anorexia nervosa criteria and severity"]),
  // ── Sleep ───────────────────────────────────────────────────────────────
  k("dc-101", 1, "insomnia", "Chandigarh · general practice", [
    "Mr Bedi, 50, a shopkeeper, has struggled to fall and stay asleep for six months.",
    "He lies awake for two hours most nights, four or five nights a week, and dreads bedtime.",
    "He watches the clock, naps in the afternoon and has one coffee in the morning.",
    "He is tired and irritable in the day but does not fall asleep while driving.",
    "His wife says he does not snore or stop breathing in his sleep.",
    "His mood is otherwise fine and he enjoys his grandchildren.",
  ], [
    ["scale", "A sleep diary for two weeks", "Sleep onset 90 to 120 minutes on most nights; afternoon naps."],
    ["scale", "A depression rating scale", "Normal."],
    ["collateral", "Ask his wife", "'No snoring. He tosses and turns and checks his phone.'"],
  ], [
    ["osa", "No snoring, pauses in breathing or sleepiness while driving."],
    ["mdd", "Mood and interest are normal."],
    ["gad", "He worries about sleep only, not many things."],
  ], "Does he get the chance to sleep, and what keeps the problem going?",
  "Insomnia disorder is difficulty starting or keeping sleep, or early waking, at least three nights a week for at least three months despite the chance to sleep, with daytime effects. Naps, clock watching and worry about sleep keep it going. CBT for insomnia is first line; hypnotics only short term.",
  "Recognise chronic insomnia and what maintains it.", "core", ["DSM-5-TR insomnia disorder criteria"]),
  k("dc-102", 1, "nrem-arousal", "Kolkata · child guidance", [
    "Ananya, 7, sits up screaming about an hour after falling asleep, two or three times a week.",
    "During these spells she is sweaty, her heart races and she does not respond to her mother.",
    "After a few minutes she lies down and sleeps again.",
    "In the morning she remembers nothing and recalls no dream.",
    "The spells began after a fever and are worse when she sleeps late.",
    "She has no daytime fears and is doing well at school.",
  ], [
    ["collateral", "Ask her mother", "'She looks at me but does not see me. In the morning she says, what scream?'"],
    ["scale", "A sleep diary", "Episodes 45 to 75 minutes after sleep, worse after late nights."],
    ["mse", "Daytime state", "Cheerful, no anxiety."],
  ], [
    ["nightmare", "Nightmares wake the child fully later in the night, and she remembers the dream."],
    ["separation-anxiety", "No daytime fear of separation."],
    ["ptsd", "No trauma and no daytime symptoms."],
  ], "When in the night do the spells come, and what does she remember?",
  "Non-REM sleep arousal disorder includes sleepwalking and sleep terrors: partial wakings from deep sleep, usually in the first third of the night, with little or no dream recall and no memory of the episode. They are common in children and triggered by sleep loss and fever. Reassure, keep her safe, keep regular sleep, and use scheduled wakings if frequent.",
  "Tell sleep terrors from nightmares by timing and memory.", "core", ["DSM-5-TR NREM sleep arousal disorders"]),
  // ── Disruptive ──────────────────────────────────────────────────────────
  k("dc-103", 1, "odd", "Bhopal · child clinic", [
    "Yash, 9, is brought because he 'argues with everyone in charge'.",
    "For a year he loses his temper most days, refuses chores and argues with parents and teachers.",
    "He deliberately annoys his sister and blames others for his mistakes.",
    "He has not hurt animals or people, stolen or destroyed property.",
    "Between arguments his mood is normal and he enjoys cricket with friends.",
    "Teachers say he can concentrate well when he wants to.",
  ], [
    ["collateral", "Ask his teacher", "'He says no just to say no. But he finishes his work quickly.'"],
    ["scale", "A behaviour rating scale", "High on defiance; low on inattention."],
    ["mse", "Mood", "Normal between outbursts."],
  ], [
    ["conduct", "No aggression, theft, destruction or serious rule breaking."],
    ["dmdd", "His mood between outbursts is normal, not persistently angry."],
    ["adhd", "He concentrates well; rule breaking is from defiance, not inattention."],
  ], "What kind of rule breaking is it, and what is his mood between?",
  "Oppositional defiant disorder is a pattern of angry or irritable mood, argumentative or defiant behaviour, or vindictiveness, with four or more symptoms for at least six months, shown with at least one person who is not a sibling. It does not violate others' rights as conduct disorder does. Parent management training is first line.",
  "Tell defiance from conduct problems and DMDD.", "core", ["DSM-5-TR oppositional defiant disorder criteria"]),
  k("dc-104", 2, "ied", "Ludhiana · psychology OPD", [
    "Harpreet, 24, a mechanic, is sent by his employer after punching a wall at work.",
    "About twice a week for six months he has shouted and thrown things over small matters.",
    "The outbursts last minutes, come out of nowhere, and he feels ashamed afterwards.",
    "Between them he is calm, works well and has no low or high moods.",
    "He does not use alcohol or drugs and has no history of fights as a child.",
    "He gains nothing from the outbursts; they cost him two jobs.",
  ], [
    ["collateral", "Ask his mother", "'He is a good boy. Then a small thing and he explodes, then cries after.'"],
    ["lab", "Urine drug screen", "Negative."],
    ["mse", "Mood and thought", "Euthymic, remorseful, no psychosis."],
  ], [
    ["antisocial-pd", "He feels remorse, gains nothing, and had no conduct problems in childhood."],
    ["bipolar-1", "No episodes of raised mood or energy; outbursts last minutes."],
    ["borderline-pd", "No unstable relationships, self-harm or identity problems."],
  ], "Are the outbursts planned or for gain, and how does he feel after?",
  "Intermittent explosive disorder is recurrent impulsive outbursts out of proportion to the trigger: verbal or non-damaging aggression about twice a week for three months, or three damaging or injuring outbursts in a year. They are not planned or for gain and cause distress or harm. Age at least six. CBT with anger management helps.",
  "Recognise impulsive, unplanned outbursts.", "clin", ["DSM-5-TR intermittent explosive disorder criteria"]),
  // ── Dissociative ────────────────────────────────────────────────────────
  k("dc-105", 3, "did", "Kolkata · trauma clinic", [
    "Ruma, 28, finds new clothes in her cupboard she does not remember buying.",
    "Friends say she sometimes speaks like a small child and calls herself 'Mini'.",
    "She loses hours, sometimes a whole day, and finds notes in handwriting not her own.",
    "She hears voices inside her head arguing about her.",
    "She was badly abused as a child by an uncle over many years.",
    "She uses no drugs, has no seizures and her thinking is organised.",
  ], [
    ["collateral", "Ask her friend", "'Sometimes she is a different person: different voice, does not know me.'"],
    ["scale", "A dissociation scale", "Very high."],
    ["lab", "EEG and urine drug screen", "Normal."],
  ], [
    ["schizophrenia", "Her voices are inside her head and she has no thought disorder or decline; identity gaps explain her picture."],
    ["borderline-pd", "She has distinct identity states and amnesia, not only unstable self-image."],
    ["dissociative-amnesia", "Memory gaps come with switches between identity states."],
  ], "What explains the lost time and the different voices?",
  "Dissociative identity disorder is disruption of identity with two or more distinct personality states, with recurrent gaps in memory for everyday events, personal information or trauma, causing distress, and not part of accepted cultural or religious practice. It is strongly linked with severe childhood trauma. Treatment is phase-based: safety and stabilisation first.",
  "Recognise identity states with everyday amnesia.", "clin", ["DSM-5-TR dissociative identity disorder criteria"]),
  k("dc-106", 3, "possession-trance", "Alappuzha · psychiatry OPD", [
    "Lakshmi, 22, a newly married woman, is brought after several episodes at her in-laws' home.",
    "During episodes she speaks in a deep voice, says she is her husband's dead grandmother and demands respect.",
    "Afterwards she remembers nothing and is distressed.",
    "Episodes happen at home after quarrels, not during temple festivals, and her family wants them to stop.",
    "Between episodes she is well, has no psychosis and uses no substances.",
    "She was married against her wishes and is treated harshly by her mother-in-law.",
  ], [
    ["collateral", "Ask her mother", "'In our temple, possession during the festival is normal. This is different; she cannot stop it.'"],
    ["lab", "EEG", "Normal."],
    ["mse", "Mental state between episodes", "Sad about the marriage, no psychosis, cognition intact."],
  ], [
    ["did", "She has a single outside identity in time-limited trances, not multiple personality states with everyday amnesia."],
    ["schizophrenia", "Between episodes she has no psychotic symptoms."],
    ["fnd", "Her episodes are a change of identity, not a loss of a neurological function."],
  ], "Is the experience accepted in her culture at that time, and does she want it?",
  "Possession trance disorder, an ICD-11 diagnosis, is trance in which identity is replaced by an outside possessing identity, involuntary and unwanted, not part of accepted cultural or religious practice, causing distress. Culturally accepted possession at a festival is not a disorder. Look for the stress behind it, here the forced marriage and harsh treatment, and work with the family respectfully.",
  "Tell culturally accepted possession from a disorder.", "clin", ["ICD-11 possession trance disorder"]),
  // ── Elimination ─────────────────────────────────────────────────────────
  k("dc-107", 1, "enuresis", "Jaipur · paediatric OPD", [
    "Rohan, 8, wets the bed four nights a week and has never been dry for long.",
    "He refuses to go on the school trip because he is ashamed.",
    "His father had the same problem until age 10.",
    "He is dry in the day and has no burning or excessive thirst.",
    "His urine test and blood sugar are normal.",
    "His parents have started scolding him in the mornings.",
  ], [
    ["lab", "Urine test and blood sugar", "Normal."],
    ["collateral", "Ask his mother", "'He sleeps very deeply. We have tried everything, even stopping water.'"],
    ["mse", "Mood", "Ashamed and quiet when the topic comes up; otherwise cheerful."],
  ], [
    ["separation-anxiety", "His worry about the trip is shame from wetting, not fear of leaving parents."],
    ["encopresis", "He wets, he does not soil."],
    ["odd", "Wetting happens in sleep, not as defiance."],
  ], "How old is he, how often does it happen, and is there a medical cause?",
  "Enuresis is repeated passing of urine into bed or clothes at least twice a week for three months, or with marked distress, at age five or older, not due to a substance or medical condition. Primary nocturnal enuresis often runs in families. Stop blame and punishment; the enuresis alarm is the most effective long-term treatment, desmopressin for short-term use.",
  "Recognise bedwetting and choose the alarm over blame.", "core", ["DSM-5-TR enuresis criteria"]),
  k("dc-108", 2, "encopresis", "Indore · child clinic", [
    "Kunal, 6, soils his shorts at school most weeks for five months.",
    "He passes large, hard stools only twice a week and avoids the school toilet.",
    "He often does not notice the soiling until other children tease him.",
    "He hides soiled underwear at home out of fear of being scolded.",
    "He has no other medical illness and his development is normal.",
    "He does not wet the bed.",
  ], [
    ["collateral", "Ask his mother", "'Since he started big school he holds it in. Now it leaks out.'"],
    ["lab", "Abdominal examination by the doctor", "Hard stool felt in the lower abdomen."],
    ["mse", "Mood", "Embarrassed, otherwise normal."],
  ], [
    ["enuresis", "He soils with stool; he does not wet."],
    ["odd", "Soiling is from constipation and overflow, not defiance."],
    ["autism", "Normal development and social skills."],
  ], "What is happening with his bowels?",
  "Encopresis is repeated passing of stool in inappropriate places at least once a month for three months, at age four or older. Most cases follow constipation with overflow, often after avoiding school toilets. Treat constipation first, then regular toilet sitting after meals with rewards, and remove blame.",
  "Look for constipation behind soiling.", "core", ["DSM-5-TR encopresis criteria"]),
  // ── Somatic ─────────────────────────────────────────────────────────────
  k("dc-109", 2, "somatic-symptom", "Patna · medicine OPD", [
    "Mrs Kumari, 45, has had body aches, burning feet and 'gas' for two years.",
    "She has seen seven doctors and had many normal tests and scans.",
    "She thinks about her symptoms most of the day and fears they mean something serious.",
    "Reassurance from doctors helps for a day, then the worry returns.",
    "She spends hours each day checking her body and reading about illnesses.",
    "Her mood is not mainly low and she still enjoys her grandchildren.",
  ], [
    ["lab", "Previous tests", "Blood counts, thyroid, B12, sugar, ultrasound all normal."],
    ["scale", "A symptom scale", "High on many body symptoms."],
    ["collateral", "Ask her daughter", "'Every week a new doctor. The pain is real, but the worry is bigger.'"],
  ], [
    ["illness-anxiety", "She has real distressing symptoms; illness anxiety has few or no symptoms."],
    ["mdd", "Mood and enjoyment are kept."],
    ["fnd", "Her symptoms are pain and discomfort, not loss of a neurological function."],
  ], "Is the problem the symptom itself, or the response to it?",
  "Somatic symptom disorder is one or more distressing body symptoms with excessive thoughts, feelings or behaviour about them: disproportionate worry about seriousness, high health anxiety, or too much time and energy spent, persistent typically for more than six months. The symptoms may or may not have a medical explanation. One regular doctor, scheduled visits and CBT help.",
  "Focus on the excessive response, not whether symptoms are explained.", "core", ["DSM-5-TR somatic symptom disorder criteria"]),
  k("dc-110", 3, "psych-factors", "Ranchi · diabetes clinic", [
    "Ajay, 19, has type 1 diabetes since age 10 and has had three admissions for ketoacidosis this year.",
    "He skips insulin when he feels low about his college results.",
    "He knows the risk and says he forgets on purpose when he is stressed.",
    "His mood is low at times but not for two weeks in a row.",
    "He has no wish to die and does not skip insulin to lose weight.",
    "His sugars are well controlled in months when he is less stressed.",
  ], [
    ["lab", "HbA1c", "Raised; past admissions with ketoacidosis."],
    ["scale", "A depression rating scale", "Mild."],
    ["collateral", "Ask his mother", "'When marks are bad, he stops insulin. When he is happy, his sugars are perfect.'"],
  ], [
    ["mdd", "His low mood does not reach a two-week episode."],
    ["bulimia", "He does not skip insulin to lose weight, which would be a compensatory behaviour."],
    ["adjustment", "The focus is how stress harms his diabetes, which this diagnosis names directly."],
  ], "Is there a medical illness, and how are his feelings affecting it?",
  "Psychological factors affecting other medical conditions is diagnosed when a medical illness is present and psychological or behavioural factors, such as stress-related insulin skipping, worsen its course, treatment or risk. It is not used when another mental disorder better explains the behaviour. Work with the diabetes team on stress coping and routines.",
  "Name behaviour that worsens a medical illness.", "clin", ["DSM-5-TR psychological factors affecting other medical conditions"]),
  // ── Trauma ──────────────────────────────────────────────────────────────
  k("dc-111", 3, "cptsd", "Delhi · NGO counselling", [
    "Sushma, 23, was trafficked at 14 and rescued from a brothel at 20.",
    "She has nightmares and flashbacks, avoids men who resemble the brothel owner and startles easily.",
    "She also has outbursts of anger she cannot control and long spells of feeling numb.",
    "She believes she is worthless and dirty and that nobody could respect her.",
    "She cannot keep friendships and cuts off people when they get close.",
    "These problems have lasted three years since her rescue.",
  ], [
    ["scale", "A trauma questionnaire", "High on re-experiencing, avoidance, threat, emotion control, self-worth and relationships."],
    ["mse", "Mood and thought", "Numb, guarded, shame, no psychosis."],
    ["collateral", "Ask her shelter worker", "'She trusts nobody. One day she shouts, next day she does not speak.'"],
  ], [
    ["ptsd", "She has PTSD symptoms plus lasting problems with emotion, self-worth and relationships after prolonged trauma."],
    ["borderline-pd", "Her problems follow prolonged trauma and centre on threat and shame, with less fear of abandonment."],
    ["mdd", "Numbness and shame sit within a trauma picture with intrusions and avoidance."],
  ], "What has she lived through, and what problems go beyond fear?",
  "Complex PTSD is an ICD-11 diagnosis after prolonged or repeated trauma from which escape is hard, such as trafficking, torture or long abuse. It needs the core PTSD symptoms plus lasting problems with emotion control, a sense of self as worthless or ashamed, and difficulty in relationships. DSM-5-TR covers it under PTSD. Phase-based treatment starts with safety and stabilisation.",
  "Recognise complex PTSD after prolonged trauma.", "clin", ["ICD-11 complex post-traumatic stress disorder"]),
  k("dc-112", 3, "rad", "Pune · adoption agency", [
    "Riya, 4, was adopted six months ago from an under-staffed orphanage where she spent three years.",
    "She rarely seeks comfort when hurt and does not respond when her new mother hugs her.",
    "She shows little positive feeling and has episodes of fear and sadness for no clear reason.",
    "She does not wander off with strangers or go to them freely.",
    "Her speech is delayed but her play shows imagination and she has no repetitive habits.",
    "Orphanage records show many changes of carers and little individual attention.",
  ], [
    ["collateral", "Ask her adoptive mother", "'When she falls she sits alone and cries silently. She does not come to me.'"],
    ["scale", "A developmental screen", "Mild language delay; social interest present."],
    ["mse", "Observation", "Watchful, withdrawn, does not seek comfort; responds a little to play."],
  ], [
    ["dsed", "She does not go to strangers freely; she withdraws."],
    ["autism", "She shows social interest and imaginative play without repetitive behaviour."],
    ["idd", "Her delay is mild and fits her neglect history."],
  ], "How does she respond to comfort, and what care did she have?",
  "Reactive attachment disorder is a child who rarely seeks or responds to comfort, with limited positive feeling and unexplained fear or sadness, after extremes of insufficient care such as neglect or frequent carer changes. It is evident before age five and the child has a developmental age of at least nine months. It improves with consistent, sensitive caregiving.",
  "Tell withdrawn attachment problems from autism and disinhibited attachment.", "clin", ["DSM-5-TR reactive attachment disorder criteria"]),
  // ── Neurocognitive ──────────────────────────────────────────────────────
  k("dc-113", 2, "vascular-ncd", "Kochi · memory clinic", [
    "Mr Nair, 70, a retired engineer, is brought by his daughter.",
    "Since a stroke a year ago he is slow, cannot plan his pension paperwork and loses track of conversations.",
    "Three months ago, after a second small stroke, he became worse almost overnight.",
    "He walks with short steps and has urinary urgency.",
    "His memory for old events is fair; he is apathetic and low at times.",
    "He has had high blood pressure and diabetes for twenty years.",
  ], [
    ["lab", "Brain scan", "Two old infarcts and widespread small-vessel changes."],
    ["scale", "A cognitive screen", "Low on attention and executive items; recall partly helped by cues."],
    ["collateral", "Ask his daughter", "'After each stroke, a step down. Between them, he stays the same.'"],
  ], [
    ["alzheimers", "Decline came in steps with strokes and affects planning and speed more than memory."],
    ["mdd", "Mood is sometimes low, but scans and the stepwise course point to a vascular cause."],
    ["lewy-ncd", "No visual hallucinations, fluctuation or parkinsonism before the decline."],
  ], "How did the decline unfold, and what do the scans show?",
  "Vascular neurocognitive disorder is decline linked in time to strokes, or prominent in attention and executive function, with evidence of cerebrovascular disease. Decline is often stepwise, with slowed thinking, apathy, gait problems and urinary urgency. Control blood pressure, sugar and cholesterol, treat depression, and support carers.",
  "Recognise stepwise decline after strokes.", "core", ["DSM-5-TR major or mild vascular neurocognitive disorder"]),
  // ── Substance ───────────────────────────────────────────────────────────
  k("dc-114", 2, "cannabis-use", "Varanasi · de-addiction centre", [
    "Sameer, 19, has smoked charas daily with friends at the ghats for two years.",
    "He now needs twice as much to feel the same effect.",
    "He has missed exams and tried twice to stop without success.",
    "When he cannot get it, he is irritable, cannot sleep and loses appetite.",
    "He continues despite his parents' anger and losing his place in the college team.",
    "He has never heard voices or held strange beliefs.",
  ], [
    ["lab", "Urine drug screen", "Positive for cannabis only."],
    ["collateral", "Ask his father", "'He was a good student. Now only friends and smoke.'"],
    ["mse", "Mood and thought", "Mildly irritable, no psychosis."],
  ], [
    ["substance-psychosis", "No hallucinations or delusions."],
    ["cannabis-withdrawal", "Withdrawal is part of his picture, but he also has tolerance, failed attempts to stop and social harm."],
    ["mdd", "Irritability and poor sleep come only when he cannot get cannabis."],
  ], "How many problems has his use caused in the last year?",
  "Cannabis use disorder is a problem pattern of cannabis use with two or more of eleven criteria within twelve months, such as tolerance, withdrawal, failed attempts to cut down, giving up activities and continuing despite harm. Severity is mild with two to three, moderate four to five, severe six or more. Motivational interviewing, CBT and contingency management help; no medicine is approved.",
  "Count use disorder criteria for cannabis.", "core", ["DSM-5-TR cannabis use disorder criteria"]),
  k("dc-115", 1, "tobacco-use", "Nashik · dental college", [
    "Ramesh, 45, a truck driver, is seen for a white patch inside his cheek.",
    "He chews gutka fifteen times a day and takes the first packet within ten minutes of waking.",
    "He has tried to quit three times but became irritable, restless and could not concentrate on the road.",
    "He keeps chewing even after the dentist warned him about cancer.",
    "He spends a large share of his daily pay on it.",
    "He drinks alcohol only at weddings.",
  ], [
    ["lab", "Biopsy of the patch", "Precancerous change."],
    ["scale", "A dependence questionnaire", "High dependence."],
    ["collateral", "Ask his wife", "'Without it he cannot drive. He hides packets in the truck.'"],
  ], [
    ["alcohol-use", "He drinks only at weddings without problems."],
    ["gad", "His restlessness comes only when he stops tobacco."],
    ["stimulant-use", "Gutka contains tobacco; no other stimulants are used."],
  ], "What does he use, and how many problems has it caused?",
  "Tobacco use disorder is a problem pattern of tobacco use with two or more of eleven criteria in twelve months, including failed attempts to quit, use despite harm and withdrawal (irritability, restlessness, poor concentration). Smokeless forms such as gutka and khaini are common in India and cause oral cancer. Offer brief advice, nicotine replacement or varenicline through the doctor, and follow-up.",
  "Recognise dependence on smokeless tobacco.", "core", ["DSM-5-TR tobacco use disorder criteria"]),
  // ── Others ──────────────────────────────────────────────────────────────
  k("dc-116", 2, "early-ejaculation", "Patna · sexual health clinic", [
    "Sanjay, 26, married eight months, comes alone, very anxious about sex but not worried about other things.",
    "On almost every occasion he ejaculates within about thirty seconds of penetration, before he wishes.",
    "It has happened since his first sexual experiences.",
    "He gets and keeps erections normally and does not blame semen loss for any weakness.",
    "He has spent a lot on herbal pills advertised on walls and now avoids intimacy.",
    "His wife is supportive but they are both distressed.",
  ], [
    ["collateral", "Ask him about his wife's view", "'She says it is fine, but I can see she is sad.'"],
    ["lab", "Medical check", "Normal; no diabetes or thyroid problem."],
    ["mse", "Anxiety", "Anxious, ashamed, no depressive episode."],
  ], [
    ["erectile", "His erections are normal."],
    ["dhat", "He does not believe semen loss causes weakness."],
    ["gad", "His anxiety is limited to sexual performance."],
  ], "What is the time to ejaculation, and is erection affected?",
  "Premature (early) ejaculation is ejaculation within about one minute of vaginal penetration and before the person wishes, on almost all occasions (75 to 100 percent) for at least six months, causing distress. Lifelong types start with first experiences. Sex education, couple-based therapy and stop-start techniques help; medicines such as SSRIs or dapoxetine are prescribed by the doctor.",
  "Recognise lifelong early ejaculation and its treatment.", "clin", ["DSM-5-TR premature (early) ejaculation criteria"]),
  k("dc-117", 2, "excoriation", "Hyderabad · dermatology referral", [
    "Farhan, 23, an MBA student, is sent by a dermatologist for scars on his face and arms.",
    "He spends an hour each night picking at small bumps and scabs in the mirror.",
    "He feels tension before picking and relief after, then shame.",
    "He has tried many times to stop, including wearing gloves.",
    "He does not think his face is ugly and is not trying to remove a flaw.",
    "He uses no stimulants and has no skin disease that itches.",
  ], [
    ["collateral", "Ask his brother", "'He avoids photos at weddings because of the marks.'"],
    ["scale", "A picking scale", "Moderate to severe."],
    ["lab", "Skin examination", "Excoriations and scars; no primary skin disease."],
  ], [
    ["bdd", "He is not picking to fix a perceived flaw in appearance."],
    ["ocd", "No obsessions; picking is driven by tension and relief."],
    ["stimulant-use", "He uses no stimulants."],
  ], "What drives the picking, and has he tried to stop?",
  "Excoriation (skin-picking) disorder is recurrent picking that causes lesions, with repeated attempts to stop, causing distress, and not due to a substance, skin condition or another disorder. It often co-occurs with hair pulling. Habit reversal training and stimulus control are first line.",
  "Recognise skin picking as a body-focused repetitive behaviour.", "core", ["DSM-5-TR excoriation disorder criteria"]),
  k("dc-118", 2, "persistent-tic", "Mysuru · paediatric neurology", [
    "Abhay, 11, has blinked hard and jerked his shoulder many times a day for about two years.",
    "He feels an urge before each movement and can hold it back briefly in class.",
    "The movements wax and wane and are worse when he is tired or excited.",
    "He has never made throat sounds, sniffs, words or other noises.",
    "The movements began at age 9.",
    "He takes no medicines and his neurological examination is normal.",
  ], [
    ["collateral", "Ask his mother", "'Only blinking and shoulder. Never any sound, even when he is ill.'"],
    ["lab", "Neurological examination", "Normal."],
    ["scale", "A tic rating scale", "Moderate motor tics; no vocal tics."],
  ], [
    ["tourette", "He has never had a vocal tic."],
    ["provisional-tic", "Tics have lasted more than a year."],
    ["ocd", "His actions follow an urge in the body, not an obsessional thought."],
  ], "What kinds of tics, and for how long?",
  "Persistent (chronic) motor or vocal tic disorder is motor tics or vocal tics, but never both, for more than one year since the first tic, starting before eighteen. Tourette's disorder needs both kinds. Psychoeducation and habit reversal training help; medicines only if severe.",
  "Classify tics by type and duration.", "core", ["DSM-5-TR tic disorders"]),
  k("dc-119", 3, "exhibitionistic", "Bhubaneswar · court referral", [
    "A 35-year-old clerk is referred by the court after being arrested for exposing himself near a women's college.",
    "He describes intense sexual urges to expose himself to unsuspecting women for two years.",
    "He has acted on them several times and feels shame afterwards.",
    "He says the urges come mostly when stressed and he cannot resist them.",
    "He has no history of mania, brain injury or memory problems.",
    "He wants help so it does not happen again.",
  ], [
    ["mse", "Mood and thought", "Anxious, remorseful, no psychosis, cognition normal."],
    ["collateral", "Ask his elder brother", "'He is shy with women. We never knew.'"],
    ["lab", "Brain scan and cognition", "Normal."],
  ], [
    ["frotteuristic", "His urges are to expose himself, not to touch or rub against people."],
    ["ftd", "No personality change or cognitive decline; scan and tests are normal."],
    ["bipolar-1", "No episodes of raised mood with disinhibition."],
  ], "What is the urge, who is it towards, and for how long?",
  "Exhibitionistic disorder is recurrent intense sexual arousal from exposing one's genitals to an unsuspecting person, for at least six months, acted on with a non-consenting person or causing distress or impairment. It is also a crime. Rule out mania and brain disease when it starts late. Treatment includes CBT relapse prevention and, for high risk, medicines through the psychiatrist.",
  "Recognise a paraphilic disorder and the role of consent.", "clin", ["DSM-5-TR exhibitionistic disorder criteria"]),
];

type Entry = [who: string, says: string, since: string, seen: string[], hints: GuideHints];

/** Openings and hints for CASES_THIN, merged into ./openings.ts. */
export const OPENINGS_THIN: Record<string, Entry> = {
  "dc-080": ["Mr Saxena, 46, a government clerk", "They are all against me. I know what they are doing.", "Many years, says his brother", ["Sits facing the door", "Asks who will read the notes", "Neatly dressed, carries a file of complaints"], [
    "Long-standing distrust without voices: think of the personality patterns, after ruling out psychosis.",
    "Suspicion bends with each new event and goes back to college; there is no single fixed belief held against all evidence.",
    "Choose between paranoid personality disorder, delusional disorder and schizotypal personality disorder."]],
  "dc-081": ["Vinay, 32, a database engineer", "I just like being alone. Is that a crime?", "Since childhood, says his mother", ["Polite but brief answers", "Little change in expression", "Came only because HR asked"], [
    "Lifelong distance from people: think of the personality patterns, and check early development.",
    "He does not want closeness and fear has no part in it; his early talk and play were normal.",
    "Choose between avoidant personality disorder, schizoid personality disorder and autism spectrum disorder."]],
  "dc-082": ["Gopal, 27, runs his father's shop", "I can feel people's thoughts when they pass. It is a gift.", "Since his teens", ["Mismatched layers of clothes", "Vague, roundabout answers", "Uneasy, looks away often"], [
    "Odd beliefs and odd ways since the teens: think of the personality patterns at the edge of psychosis.",
    "His unusual beliefs are not fixed, the shadow comes with insight, and there has been no decline.",
    "Choose between schizophrenia, schizoid personality disorder and schizotypal personality disorder."]],
  "dc-083": ["Riya, 30, an events manager", "Nobody takes my feelings seriously, ever!", "Since school, says her sister", ["Striking clothes and jewellery", "Speaks warmly to the receptionist as an old friend", "Tears come and go quickly"], [
    "A dramatic, lifelong style: think of the dramatic personality patterns.",
    "She needs to be the centre, her feelings shift fast and look shallow, and there is no self-harm or emptiness.",
    "Choose between histrionic personality disorder, borderline personality disorder and narcissistic personality disorder."]],
  "dc-084": ["Mr Malhotra, 41, a sales director", "My wife does not appreciate what she has.", "Since his twenties, says his wife", ["Arrives late and complains about the wait", "Talks over his wife", "Expensive watch, checks it often"], [
    "Constant grandiosity in a couple crisis: think of the dramatic personality patterns, after mood episodes.",
    "He needs admiration, feels entitled and shows little empathy; there have never been spells of less sleep or racing thoughts.",
    "Choose between bipolar I disorder, narcissistic personality disorder and antisocial personality disorder."]],
  "dc-085": ["Kavita, 35, a homemaker", "I cannot decide anything without Mummy.", "Since her teens", ["Asks the counsellor where she should sit", "Checks her phone for messages from her mother", "Soft voice, agrees quickly"], [
    "Leaning on others for everyday choices: think of the anxious personality patterns.",
    "She seeks care rather than avoiding people, never disagrees for fear of losing support and quickly found a new partner in college.",
    "Choose between avoidant personality disorder, borderline personality disorder and dependent personality disorder."]],
  "dc-086": ["Sneha, 20, a commerce student", "He did not reply. I could not breathe. I had to cut.", "Since her mid-teens", ["Fresh cuts on the forearm", "Shifts from tears to anger in minutes", "Checks her phone repeatedly"], [
    "Self-harm after a relationship trigger: think of the personality patterns, after mood episodes.",
    "Her moods last hours and follow slights, with emptiness, identity confusion and fear of abandonment.",
    "Choose between borderline personality disorder, bipolar II disorder and histrionic personality disorder."]],
  "dc-087": ["Mr Raghavan, 52, an accounts officer", "If they did things properly I would not need to redo them.", "As long as his family can remember", ["Brings a typed list of concerns", "Corrects the counsellor's spelling of his name", "Sits upright, precise speech"], [
    "Rules, lists and control that the person feels are right: think of the personality patterns, after OCD.",
    "His perfectionism makes reports late, he cannot delegate and keeps broken things, yet none of it feels unwanted to him.",
    "Choose between OCD, obsessive-compulsive personality disorder and hoarding disorder."]],
  "dc-088": ["Pooja, 26, a software tester", "This is my third time feeling this low. Nothing works.", "Two weeks for this episode", ["Slow speech", "Tearful", "Her sister came along"], [
    "Recurrent low mood: before calling it unipolar, ask about any high spell.",
    "Five days of little sleep and feeling brilliant, noticed by family, without admission or psychosis.",
    "Choose between major depressive disorder, bipolar I disorder and bipolar II disorder."]],
  "dc-089": ["Arjun, 23, a law student", "I am going to be Chief Justice. Nobody understands my plans!", "Eight days", ["Talks very fast", "Brightly dressed at 2 a.m.", "Friends look worried"], [
    "Raised mood with little sleep: think of the bipolar disorders.",
    "Eight days, fees spent, studies stopped and he needs care tonight; no drugs on the screen.",
    "Choose between bipolar I disorder, bipolar II disorder and a substance-induced bipolar disorder."]],
  "dc-090": ["Ann, 19, a design student", "My mood flips like a switch. I never know which Ann will wake up.", "Since Class 10", ["Bright and talkative today", "Sketchbook full of half-finished work", "Brings a mood diary"], [
    "Ups and downs for years: think of the bipolar spectrum, and measure how big they are.",
    "Many highs and lows for over two years, never reaching a full episode, never two months well.",
    "Choose between bipolar II disorder, cyclothymic disorder and borderline personality disorder."]],
  "dc-091": ["Mr Rizvi, 58, a shop owner", "I feel wonderful! I will buy three more shops.", "Five days", ["Inhaler beside the bed", "Talks loudly to the whole ward", "Has not slept, nurses say"], [
    "A first high in late middle age in hospital: look at the medicine chart.",
    "The high began within days of high-dose steroids, with no earlier mood history and normal attention.",
    "Choose between bipolar I disorder, delirium and substance-induced bipolar disorder."]],
  "dc-092": ["Nisha, 34, a school administrator", "I have so much to do, I do not need sleep.", "Two weeks", ["Fine tremor of the hands", "Sweating in a cool room", "Neck looks full"], [
    "A first high with body signs: think of medical causes of raised mood.",
    "Weight loss, tremor, sweating, fast pulse and a full neck with no past mood history.",
    "Choose between bipolar disorder due to another medical condition, bipolar I disorder and anxiety due to another medical condition."]],
  "dc-093": ["Aman, 12, a Class 7 student", "I will not go near the needle. I will fall.", "Since age 7", ["Turns pale when the nurse passes", "Covers his arm", "Calm otherwise"], [
    "Fear of one thing, with fainting: think of the anxiety disorders with a single trigger.",
    "Blood, injury and injections only, every time, with a racing heart then fainting.",
    "Choose between panic disorder, specific phobia and social anxiety disorder."]],
  "dc-094": ["Mr Arora, 38, a bank manager", "My heart will stop one day. The doctors are missing something.", "Two months", ["Holds his wrist to check his pulse", "Carries reports from four emergency visits", "Sweaty palms"], [
    "Sudden attacks with normal heart tests: think of the anxiety disorders.",
    "Attacks come out of the blue, peak in minutes, and he now worries about the next one and avoids exercise.",
    "Choose between agoraphobia, illness anxiety disorder and panic disorder."]],
  "dc-095": ["Shruti, 19, a B.Sc. student", "Everyone will see my hands shake and laugh at me.", "Since Class 9", ["Blushes when greeted", "Speaks softly", "Relaxes when talking about friends at home"], [
    "Fear that comes with being watched: think of the anxiety disorders.",
    "She fears showing anxiety and being humiliated, avoids eating and speaking before others, and is easy with close friends.",
    "Choose between social anxiety disorder, avoidant personality disorder and panic disorder."]],
  "dc-096": ["Mrs Desai, 44, a homemaker", "I keep thinking something bad will happen to someone.", "More than a year", ["Rubs her neck often", "Talks about many worries in one breath", "Looks tired"], [
    "Worry plus body tension: think of the anxiety disorders, after the thyroid.",
    "Worry jumps across family, money and health, more days than not for over a year, with tension and poor sleep.",
    "Choose between panic disorder, generalised anxiety disorder and major depressive disorder."]],
  "dc-097": ["Mrs Kharkongor, 49, a teacher", "My heart races and my head bursts. Then it goes.", "Three months", ["Thin", "Calm today", "Brings her blood pressure readings"], [
    "Attacks of fear in midlife with abnormal signs: think of medical causes before calling it anxiety.",
    "Very high blood pressure during attacks, normal between, with weight loss and a raised urine test.",
    "Choose between panic disorder, generalised anxiety disorder and anxiety disorder due to another medical condition."]],
  "dc-098": ["Rohit, 31, a call-centre worker", "I want to lose weight but at night I cannot stop eating.", "Six months", ["BMI 32", "Looks ashamed when asked about food", "Brings a food diary"], [
    "Eating with loss of control: think of the eating disorders, and ask what happens after.",
    "Weekly episodes of eating a lot, fast and alone, with disgust after, and nothing done to undo them.",
    "Choose between binge-eating disorder, bulimia nervosa and major depressive disorder."]],
  "dc-099": ["Munni, 5, from a village near Varanasi", "She does not eat food, only mud.", "About four months", ["Pale", "Plays happily with blocks", "Mud under her nails"], [
    "A child eating things that are not food: think of the feeding disorders, and check the blood.",
    "Mud and chalk daily for months, at age five, not a family custom, with anaemia and worms.",
    "Choose between ARFID, pica and intellectual developmental disorder."]],
  "dc-100": ["Karan, 17, a state-level swimmer", "I just want to be lean. My stomach is still flabby.", "Eight months", ["Very thin under a loose hoodie", "Slow pulse on the monitor", "Says he feels fine"], [
    "Weight loss in a young athlete: think of the eating disorders, whatever the sex.",
    "Deliberate restriction, very low BMI, fear of gaining weight and a distorted view of his body.",
    "Choose between ARFID, body dysmorphic disorder and anorexia nervosa."]],
  "dc-101": ["Mr Bedi, 50, a shopkeeper", "I lie awake for hours. I dread going to bed.", "Six months", ["Yawning", "Rubs his eyes often", "Mood bright when talking of grandchildren"], [
    "Poor sleep with daytime effects: think of the sleep disorders, then check mood and breathing.",
    "Trouble sleeping on most nights for six months despite the chance, kept going by naps and clock watching.",
    "Choose between insomnia disorder, obstructive sleep apnoea and major depressive disorder."]],
  "dc-102": ["Ananya, 7, a Class 2 student", "She screams at night and does not know me.", "Two months", ["Cheerful in the clinic", "Draws a picture of her family", "Parents look exhausted"], [
    "Night-time events in a child: think of the parasomnias, and note the timing.",
    "Spells come early in the night, she cannot be comforted and remembers nothing, with no dream recall.",
    "Choose between nightmare disorder, non-REM sleep arousal disorder and separation anxiety disorder."]],
  "dc-103": ["Yash, 9, a Class 4 student", "He argues with everyone in charge.", "About a year", ["Rolls his eyes at his mother", "Answers the counsellor's questions politely", "Plays well with a puzzle"], [
    "Arguing with adults: think of the disruptive behaviour disorders, and check his mood between.",
    "Temper, arguing and annoying others for a year, without aggression, theft or destruction, and normal mood between.",
    "Choose between conduct disorder, DMDD and oppositional defiant disorder."]],
  "dc-104": ["Harpreet, 24, a mechanic", "Something small happens and I explode. Then I feel terrible.", "Six months", ["Bruised knuckles", "Quiet and polite in the room", "Apologises for his employer's letter"], [
    "Rage far out of proportion to the trigger: think of the impulse-control disorders, after mood and drugs.",
    "Outbursts twice a week for six months, unplanned, for no gain, with shame after and no drugs.",
    "Choose between intermittent explosive disorder, antisocial personality disorder and bipolar I disorder."]],
  "dc-105": ["Ruma, 28, an office assistant", "I find things I do not remember buying. People say I was someone else.", "Several years", ["Looks puzzled about a date", "Speaks quietly", "Holds a notebook in different handwriting"], [
    "Lost time and changes in who she is: think of the dissociative disorders, after drugs and seizures.",
    "Different identity states noticed by others, everyday memory gaps, and severe childhood abuse.",
    "Choose between schizophrenia, dissociative identity disorder and dissociative amnesia."]],
  "dc-106": ["Lakshmi, 22, newly married", "I do not know what happens. They say I become someone else.", "Four months", ["Quiet, eyes down", "Mother-in-law speaks for her", "New mangalsutra"], [
    "Episodes of becoming another identity: think of the dissociative disorders, and of culture.",
    "The episodes are unwanted, happen after quarrels rather than at festivals, and her own family says they differ from accepted temple practice.",
    "Choose between dissociative identity disorder, schizophrenia and possession trance disorder."]],
  "dc-107": ["Rohan, 8, a Class 3 student", "He still wets the bed. We are tired of washing.", "Since always", ["Looks at the floor when it is mentioned", "Plays cricket in the waiting area", "Father nods knowingly"], [
    "A school-age child wet at night: think of the elimination disorders, after a medical check.",
    "Four nights a week at age eight, never dry for long, normal urine and sugar, and a family history.",
    "Choose between enuresis, encopresis and separation anxiety disorder."]],
  "dc-108": ["Kunal, 6, a Class 1 student", "He dirties his shorts at school.", "Five months", ["Shy", "Sits uncomfortably", "Mother has spare clothes in her bag"], [
    "A young child dirtying clothes with stool: think of the elimination disorders, and ask about bowels.",
    "Hard stools twice a week, holding in at school, and leaking he does not notice.",
    "Choose between enuresis, encopresis and oppositional defiant disorder."]],
  "dc-109": ["Mrs Kumari, 45, a homemaker", "The pain is everywhere. Doctors say nothing is wrong but I know something is.", "Two years", ["A thick file of reports", "Rubs her feet while talking", "Smiles when her grandchild runs in"], [
    "Body symptoms with many normal tests: think of the somatic disorders.",
    "Real symptoms, with worry, checking and time spent that are far out of proportion, and reassurance helps only briefly.",
    "Choose between illness anxiety disorder, major depressive disorder and somatic symptom disorder."]],
  "dc-110": ["Ajay, 19, a B.Com student", "When things go bad I just stop the injections.", "This year", ["Insulin pen in his pocket", "Thin but not underweight", "Shrugs when admissions are mentioned"], [
    "A medical illness made worse by behaviour: think of the somatic chapter, after mood and eating.",
    "He skips insulin under stress, not to lose weight and not from a depressive episode, and his diabetes suffers.",
    "Choose between psychological factors affecting other medical conditions, major depressive disorder and bulimia nervosa."]],
  "dc-111": ["Sushma, 23, lives in a shelter", "I am dirty. Nobody will ever respect me.", "Three years since her rescue", ["Sits near the door", "Startles at a man's voice", "Flat expression"], [
    "Long, repeated trauma: think of the trauma disorders, and ask what goes beyond fear.",
    "Flashbacks and avoidance plus lasting anger control problems, a sense of worthlessness and cutting people off.",
    "Choose between PTSD, complex PTSD and borderline personality disorder."]],
  "dc-112": ["Riya, 4, adopted six months ago", "She does not come to me even when she is hurt.", "Since adoption", ["Plays alone in the corner", "Watches adults closely", "Does not go to the counsellor"], [
    "A young child after neglect: think of the attachment disorders, after development.",
    "She rarely seeks or accepts comfort, shows little positive feeling and does not go to strangers.",
    "Choose between disinhibited social engagement disorder, autism spectrum disorder and reactive attachment disorder."]],
  "dc-113": ["Mr Nair, 70, a retired engineer", "My father has become slow, like a different man.", "About a year", ["Short, shuffling steps", "Answers slowly but correctly", "Asks for the toilet twice"], [
    "Decline in late life after illness: think of the neurocognitive disorders, and how the decline unfolded.",
    "Step-like worsening after strokes, slow thinking and poor planning more than memory, with gait and bladder signs.",
    "Choose between vascular neurocognitive disorder, Alzheimer's disease and depression."]],
  "dc-114": ["Sameer, 19, a B.A. student", "I can stop any time. It just relaxes me.", "Two years", ["Red eyes", "Restless leg", "Father sits silently beside him"], [
    "Daily use of a substance: think of the use disorders, and count the problems.",
    "Tolerance, withdrawal, failed attempts to stop, missed exams and continuing despite harm, without psychosis.",
    "Choose between cannabis withdrawal, cannabis use disorder and substance-induced psychotic disorder."]],
  "dc-115": ["Ramesh, 45, a truck driver", "Without it I cannot drive straight.", "Twenty years", ["Stained teeth", "Packet in his shirt pocket", "White patch inside the cheek"], [
    "Daily use despite a warning: think of the use disorders, and what he uses.",
    "First use within minutes of waking, restless and irritable when he stops, and use despite a precancerous patch.",
    "Choose between alcohol use disorder, stimulant use disorder and tobacco use disorder."]],
  "dc-116": ["Sanjay, 26, an accountant", "It is over before it starts. I have tried every medicine.", "Since his first experiences", ["Very anxious", "Brings herbal pill wrappers", "Came alone"], [
    "A sexual concern in a young man: think of the sexual dysfunctions, and ask about timing and erection.",
    "Ejaculation within about thirty seconds on almost every occasion since the start, with normal erections.",
    "Choose between premature (early) ejaculation, erectile disorder and Dhat syndrome."]],
  "dc-117": ["Farhan, 23, an MBA student", "I know I should stop. Every night I end up at the mirror.", "Several years", ["Scars on the cheeks and forearms", "Short nails", "Avoids eye contact"], [
    "A repeated behaviour that damages the body: think of the body-focused repetitive behaviours.",
    "Tension then relief with picking, many attempts to stop, and no wish to fix his appearance.",
    "Choose between body dysmorphic disorder, excoriation disorder and OCD."]],
  "dc-118": ["Abhay, 11, a Class 6 student", "My eyes and shoulder move by themselves. I can stop them for a bit.", "About two years", ["Hard blinking", "Shoulder jerks", "No sounds during the visit"], [
    "Sudden, repeated movements in a child: think of the tic disorders, and sort them by type and time.",
    "Only motor tics, never a sound, for more than a year, starting at age nine.",
    "Choose between Tourette's disorder, provisional tic disorder and persistent motor or vocal tic disorder."]],
  "dc-119": ["A 35-year-old clerk", "I do not want this to happen again. I need help.", "About two years", ["Escorted by a court officer", "Looks down, ashamed", "Speaks quietly"], [
    "Sexual urges acted on with strangers: think of the paraphilic disorders, after mania and brain disease.",
    "Urges to show himself to unsuspecting women, for two years, acted on, with normal brain tests and no mood episodes.",
    "Choose between exhibitionistic disorder, frotteuristic disorder and frontotemporal dementia."]],
};
