/**
 * Case files, set F: children and adolescents. Original teaching cases;
 * names, places and details are invented. Server only.
 */
import type { CaseFile } from "./types";

export const CASES_F: CaseFile[] = [
  {
    id: "cf-26",
    title: "The boy the school wants out",
    patient: "Karan Thakur, 13, Class 8",
    setting: "Child guidance clinic, civil hospital, Shimla",
    topic: "child",
    level: 4,
    opening: [
      "Letter from the principal: 'Repeated fights, stealing from classmates, bunking. Final warning before he is sent away. ? ADHD.'",
      "Karan, arms folded: 'Everyone hates me. I don't care.'",
    ],
    moves: 5,
    docs: [
      { id: "school", kind: "school", title: "School discipline record", from: "Principal's office", key: true, lines: [
        "Class 6: took money from a teacher's bag. Class 7: hit a younger boy with a cricket stump, needed stitches.",
        "Class 8: bunks most Saturdays, set fire to dustbin papers in the toilet, lies easily when caught.",
        "'In class he can sit and copy for long periods when he wants to.'",
      ] },
      { id: "fam", kind: "family", title: "Talk with his mother", from: "Psychology intern", key: true, lines: [
        "'His father drinks and beats him with a belt. Karan has started shouting back.'",
        "'From age 9 he would hurt the neighbour's dog and lie about it.'",
        "'He is gentle with his baby sister.'",
      ] },
      { id: "int", kind: "interview", title: "Interview with Karan, alone", from: "Psychology intern", lines: [
        "After rapport through cricket: 'Papa hits me when he drinks. Last week on my back.' Shows old belt marks.",
        "Smokes beedis with older boys; has tried alcohol twice.",
        "Asked about hurting himself: 'Sometimes I think it is better if I run away or die.' No plan.",
      ] },
      { id: "rating", kind: "scale", title: "Parent and teacher rating forms", from: "Mother and class teacher", lines: [
        "Conduct items high in both. Inattention and hyperactivity items within the normal range at home and moderate at school.",
      ] },
      { id: "opd", kind: "opd", title: "Developmental history", from: "Junior resident", lines: [
        "Normal birth and milestones. Did well until Class 4. Problems began around age 9.",
      ] },
      { id: "lab", kind: "lab", title: "Physical check", from: "Paediatric OPD", lines: [
        "Healed linear bruises across the back. Hearing and vision normal.",
      ] },
      { id: "old", kind: "old-notes", title: "Class 3 report card", from: "Mother's file", lines: [
        "'Cheerful, attentive, good in sports.'",
      ] },
    ],
    options: [
      { id: "cd", label: "Conduct disorder, childhood-onset type", why: "Right. A repeated pattern of serious rule breaking across years: aggression (hurting a child with a stump, cruelty to a dog), theft, fire setting, truancy and lying, with onset before age 10. ADHD ratings are not high across settings. He is also being physically abused, which must be acted on." },
      { id: "adhd", label: "ADHD, combined presentation", why: "Attention and activity are within normal limits at home and he can sit and work when he wants to. The core problem is serious conduct, not ADHD." },
      { id: "odd", label: "Oppositional defiant disorder", why: "ODD is anger, arguing and defiance. Karan's behaviour goes further: aggression, theft, fire setting and cruelty to animals point to conduct disorder." },
      { id: "dep", label: "Childhood depression with irritability", why: "He has some hopeless thoughts, which must be taken seriously, but the long pattern of violating others' rights is conduct disorder." },
      { id: "ptsd", label: "PTSD from abuse at home", why: "Abuse is clearly part of his story and trauma symptoms should be assessed, but there are no reported intrusions or avoidance; the presenting pattern is conduct disorder." },
    ],
    answer: "cd",
    claims: [
      { id: "c1", doc: "school", ok: true, text: "Hit a younger boy with a stump, stealing, fire setting, bunking", why: "Several conduct disorder criteria across categories." },
      { id: "c2", doc: "fam", ok: true, text: "Hurt the neighbour's dog from age 9", why: "Cruelty to animals, and onset before age 10." },
      { id: "c3", doc: "rating", ok: true, text: "Conduct items high at home and school; ADHD items not high at home", why: "Supports conduct disorder over ADHD." },
      { id: "c4", doc: "opd", ok: true, text: "Did well until Class 4, problems from around age 9", why: "Dates the onset as childhood-onset type." },
      { id: "c5", doc: "fam", ok: false, text: "Gentle with his baby sister", why: "A strength to build on, not a criterion." },
      { id: "c6", doc: "lab", ok: false, text: "Hearing and vision normal", why: "Rules out a sensory cause; not diagnostic." },
      { id: "c7", doc: "old", ok: false, text: "Cheerful and attentive in Class 3", why: "Shows his earlier level, not the diagnosis." },
    ],
    chain: [
      { doc: "School record", finding: "Aggression, theft, fire setting, truancy, lying over years", meaning: "A persistent conduct pattern." },
      { doc: "Mother", finding: "Cruelty to a dog from age 9; father beats him", meaning: "Childhood onset and a home of violence." },
      { doc: "Rating forms", finding: "Conduct high, ADHD not high across settings", meaning: "Not ADHD." },
      { doc: "Interview and physical check", finding: "Belt marks, hopeless thoughts", meaning: "Safeguarding and risk come first." },
    ],
    risk: "Physical abuse at home, with belt marks and a beating last week: follow child protection steps, inform the consultant, and contact Childline 1098 or the child welfare committee as your service requires. Passive wishes to run away or die: assess and plan safety. Fire setting and fighting are risks to others.",
    formulation: [
      "Predisposing: a violent, drinking father; harsh punishment.",
      "Precipitating: escalating abuse around age 9.",
      "Perpetuating: older peers, beedis and alcohol, school exclusion threats, more beatings.",
      "Protective: a caring mother, love for his sister, cricket.",
      "Presenting: a final warning from school.",
    ],
    plan: [
      "Safeguarding first: share the abuse with the consultant and follow the child protection route.",
      "Parent management training with his mother; school liaison to avoid exclusion.",
      "Work with Karan on anger, peers and substances; build on cricket.",
      "Assess for trauma symptoms and low mood over time.",
    ],
    errors: [
      "Accepting the school's ADHD label.",
      "Missing the abuse because the referral was about behaviour.",
      "Treating him only as a 'bad boy' without asking what happens at home.",
    ],
  },
  {
    id: "cf-27",
    title: "Silent at school",
    patient: "Ira Kapoor, 6, Class 1",
    setting: "Child guidance clinic, Chandigarh",
    topic: "child",
    level: 3,
    opening: [
      "Class teacher's note: 'Ira has not said a word in class for the whole term. ? hearing problem or autism.'",
      "Her mother: 'At home she talks non-stop, sings, bosses her brother.'",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Talk with her mother", from: "Psychology intern", key: true, lines: [
        "'She talks freely with us and her cousins. When a guest comes, she hides behind me and goes silent.'",
        "'She plays pretend with dolls, makes up stories, laughs at jokes.'",
        "'I was very shy too as a child.'",
      ] },
      { id: "video", kind: "interview", title: "Home video shown by the mother", from: "Psychology intern", key: true, lines: [
        "Ira sings a full rhyme in clear Hindi and English, with eye contact and gestures.",
      ] },
      { id: "school", kind: "school", title: "Teacher's observation sheet", from: "Class teacher", lines: [
        "'Nods and points to answer. Does her written work well. Plays with one friend at break but does not speak to her either.'",
      ] },
      { id: "lab", kind: "lab", title: "ENT tests", from: "ENT department", lines: [
        "Normal hearing in both ears.",
      ] },
      { id: "int", kind: "interview", title: "Clinic session", from: "Psychology intern", lines: [
        "Silent, stiff, looks down; nods to yes or no questions; draws a happy family when given crayons; whispers one word to her mother when the intern turns away.",
      ] },
      { id: "opd", kind: "opd", title: "Developmental history", from: "Junior resident", lines: [
        "Normal milestones; first words at 12 months; sentences by two and a half.",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire scores (parent)", from: "Mother", lines: [
        "High on social fear items; separation items mild.",
      ] },
    ],
    options: [
      { id: "sm", label: "Selective mutism at school", why: "Right. A consistent failure to speak at school and with unfamiliar people for more than a month, while speaking normally at home, with normal language, hearing and social play, fits selective mutism, which is usually linked to social anxiety." },
      { id: "asd", label: "Autism spectrum disorder", why: "She plays pretend, uses gestures and eye contact, jokes and speaks fluently at home. Her silence is situation-specific, not a communication difference." },
      { id: "hear", label: "A hearing problem at school", why: "Her hearing test is normal and she speaks clearly at home." },
      { id: "lang", label: "A language disorder in speech", why: "Her milestones and home speech are normal in two languages." },
      { id: "adj", label: "Normal shyness in a new class", why: "Shyness usually eases in weeks. A whole term of total silence at school with impairment is more than shyness." },
    ],
    answer: "sm",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "Talks non-stop at home, silent with guests", why: "Speech depends on the setting." },
      { id: "c2", doc: "video", ok: true, text: "Sings a full rhyme clearly at home", why: "Normal speech and language ability." },
      { id: "c3", doc: "school", ok: true, text: "Nods and points but does not speak in class for a term", why: "Persistent failure to speak at school, beyond a month." },
      { id: "c4", doc: "scale", ok: true, text: "High social fear items", why: "Selective mutism is closely linked to social anxiety." },
      { id: "c5", doc: "lab", ok: true, text: "Normal hearing", why: "Rules out a hearing problem, a look-alike on the list." },
      { id: "c6", doc: "fam", ok: false, text: "Her mother was shy as a child", why: "A possible family trait; not a criterion." },
      { id: "c7", doc: "int", ok: false, text: "Draws a happy family", why: "This does not point to one diagnosis over another." },
      { id: "c9", doc: "opd", ok: false, text: "First words at 12 months", why: "Normal development; it does not decide between the options." },
    ],
    chain: [
      { doc: "Mother and video", finding: "Fluent, playful speech at home", meaning: "Language and social skills are intact." },
      { doc: "Teacher", finding: "Silent for a term, communicates by gesture", meaning: "Setting-specific mutism with impairment." },
      { doc: "ENT tests", finding: "Normal", meaning: "No sensory cause." },
      { doc: "Questionnaire", finding: "High social fear", meaning: "The anxiety behind it." },
    ],
    risk: "Low risk. The main risk is the silence becoming entrenched and her being labelled or teased. Ask about bullying.",
    formulation: [
      "Predisposing: an anxious, shy temperament, as in her mother.",
      "Precipitating: starting formal school.",
      "Perpetuating: others speaking for her, pressure to talk, relief when she stays silent.",
      "Protective: rich speech at home, a friend at school, a caring teacher and mother.",
      "Presenting: a term of silence in Class 1.",
    ],
    plan: [
      "Explain selective mutism as anxiety, not stubbornness or rudeness.",
      "Graded exposure using 'sliding in': speak with her mother in the classroom after school, then add the teacher step by step.",
      "Ask the school not to pressure or reward silence, and to praise any sound or word calmly.",
    ],
    errors: [
      "Calling it autism or deafness without checking home speech.",
      "Forcing her to talk in front of the class.",
      "Waiting for her to grow out of it.",
    ],
  },
  {
    id: "cf-28",
    title: "Blinks and noises",
    patient: "Aditya Rao, 10, Class 5",
    setting: "Child neurology and psychology OPD, Hyderabad",
    topic: "child",
    level: 3,
    opening: [
      "Referral from a paediatrician: 'Eye blinking, shoulder jerks and throat clearing for 18 months. Eye check normal. Please see.'",
      "His father: 'Teachers scold him for making noises on purpose.'",
    ],
    moves: 5,
    docs: [
      { id: "opd", kind: "opd", title: "History from the first visit", from: "Junior resident", key: true, lines: [
        "Eye blinking from age 8, then shoulder shrugging, then throat clearing and sniffing for over a year.",
        "Tics come and go, worse when tired or excited, less when playing chess.",
        "He feels an 'itch' before a tic and relief afterwards. Can hold them back in the exam hall for a while.",
      ] },
      { id: "video", kind: "interview", title: "Clinic observation", from: "Psychology intern", key: true, lines: [
        "Several quick blinks, a head jerk and a short grunt during a twenty-minute talk; fewer when absorbed in a puzzle.",
      ] },
      { id: "fam", kind: "family", title: "Talk with his parents", from: "Psychology intern", lines: [
        "'His uncle used to twitch his face as a boy.'",
        "'He has to touch the door frame twice before going out, or he feels wrong.'",
      ] },
      { id: "school", kind: "school", title: "Teacher's note", from: "Class teacher", lines: [
        "'Good student, a little restless. Classmates mimic his noises.'",
      ] },
      { id: "lab", kind: "lab", title: "Tests", from: "Ophthalmology and paediatrics", lines: [
        "Eye examination normal. No allergies on testing. Neurological examination normal.",
      ] },
      { id: "scale", kind: "scale", title: "Rating scales", from: "Psychology intern", lines: [
        "Tic severity: moderate. ADHD screen: borderline. OCD screen: mild.",
      ] },
      { id: "rx", kind: "rx", title: "Previous slip", from: "Local clinic", lines: [
        "'Eye drops for allergic conjunctivitis.' No change.",
      ] },
    ],
    options: [
      { id: "tour", label: "Tourette's disorder with tics", why: "Right. Several motor tics (blinking, shrugging, head jerks) and at least one vocal tic (throat clearing, grunting) for more than a year, starting before 18, with a premonitory urge, waxing and waning, and a family history, fit Tourette's disorder. Mild OCD and attention traits commonly come with it." },
      { id: "chronic", label: "Persistent motor tic disorder", why: "That needs motor or vocal tics, not both. He has both motor and vocal tics for over a year." },
      { id: "prov", label: "Provisional tic disorder", why: "Provisional tic disorder lasts less than a year. His tics have lasted 18 months." },
      { id: "ocd", label: "OCD with repeated movements", why: "He has some touching rituals, but blinks and grunts preceded by an urge are tics, not compulsions driven by obsessions." },
      { id: "allergy", label: "Eye allergy and a cough habit", why: "Eye and allergy tests are normal and drops did not help; the pattern of several changing tics is a tic disorder." },
    ],
    answer: "tour",
    claims: [
      { id: "c1", doc: "opd", ok: true, text: "Blinking, shrugging, throat clearing and sniffing for over a year", why: "Multiple motor tics and vocal tics over more than a year." },
      { id: "c2", doc: "opd", ok: true, text: "An 'itch' before a tic and relief afterwards", why: "A premonitory urge, typical of tics." },
      { id: "c3", doc: "video", ok: true, text: "Fewer tics when absorbed in a puzzle", why: "Tics wax and wane and lessen with focused activity." },
      { id: "c4", doc: "fam", ok: true, text: "An uncle who twitched as a boy", why: "Tic disorders run in families." },
      { id: "c5", doc: "lab", ok: false, text: "Neurological examination normal", why: "Expected in Tourette's; reassuring but not diagnostic." },
      { id: "c6", doc: "rx", ok: false, text: "Eye drops did not help", why: "Points away from allergy, but not evidence for the diagnosis on its own." },
      { id: "c7", doc: "school", ok: false, text: "Good student, a little restless", why: "Not a criterion." },
    ],
    chain: [
      { doc: "History from the first visit", finding: "Motor and vocal tics for 18 months, urge and relief", meaning: "Tourette's disorder." },
      { doc: "Clinic observation", finding: "Tics seen, fewer when focused", meaning: "Confirms the pattern." },
      { doc: "Parents", finding: "Family history; touching rituals", meaning: "Common family and OCD links." },
      { doc: "Tests", finding: "Normal eye and neurological exams", meaning: "No other cause." },
    ],
    risk: "Low risk. The main harm is teasing and teachers punishing tics. Ask about bullying and mood.",
    formulation: [
      "Predisposing: family history of tics.",
      "Precipitating: none clear; tics often begin around this age.",
      "Perpetuating: stress, tiredness, scolding and mimicry.",
      "Protective: good studies, chess, supportive parents.",
      "Presenting: blinking and noises punished at school.",
    ],
    plan: [
      "Explain tics to the family and school: not on purpose, often improve in the teens.",
      "Comprehensive behavioural intervention for tics (habit reversal) if they cause distress.",
      "Ask the school to stop punishing tics and to address mimicry.",
      "Monitor attention and OCD symptoms; share severity with the psychiatrist.",
    ],
    errors: [
      "Treating tics as naughtiness.",
      "Calling it Tourette's only when there is swearing.",
      "Missing the common OCD and attention problems that come with it.",
    ],
  },
  {
    id: "cf-29",
    title: "Always last in class",
    patient: "Pooja Sahu, 11, Class 5 (repeating)",
    setting: "Child guidance clinic, district hospital, Raipur",
    topic: "child",
    level: 4,
    opening: [
      "School referral: 'Very slow learner. Failed Class 4 once. Cannot do simple sums. ? learning disability.'",
      "Her mother: 'She helps at home, but I have to tell her every step.'",
    ],
    moves: 5,
    docs: [
      { id: "opd", kind: "opd", title: "Developmental history", from: "Junior resident", key: true, lines: [
        "Born at home, did not cry at once, 'became blue'. Walked at 2 years, first words at 2 and a half, sentences at 4.",
        "Can bathe and dress herself, but cannot handle money or travel alone to the market.",
      ] },
      { id: "test", kind: "scale", title: "Psychological testing", from: "Clinical psychologist", key: true, lines: [
        "Intelligence testing: well below average, in the mild impairment range, across verbal and non-verbal tasks.",
        "Adaptive behaviour scale: below age level in communication, daily living and social skills.",
      ] },
      { id: "school", kind: "school", title: "Teacher's note", from: "Class teacher", lines: [
        "'Behind in every subject, reading, writing and maths alike. Friendly, likes drawing.'",
      ] },
      { id: "fam", kind: "family", title: "Talk with her mother", from: "Psychology intern", lines: [
        "'Her younger brother is quicker than her in everything.'",
        "'Neighbours tease her and call her pagal.'",
      ] },
      { id: "lab", kind: "lab", title: "Medical tests", from: "Paediatrics", lines: [
        "Thyroid normal. Hearing and vision normal. No seizures.",
      ] },
      { id: "int", kind: "interview", title: "Interview with Pooja", from: "Psychology intern", lines: [
        "Cheerful; answers simple questions in short sentences; counts to 20; recognises some letters.",
      ] },
      { id: "rx", kind: "rx", title: "Previous slip", from: "Local doctor", lines: [
        "'Brain tonic syrup, 2 spoons daily.'",
      ] },
    ],
    options: [
      { id: "id", label: "Intellectual disability, mild", why: "Right. Delayed milestones from early childhood, possible birth asphyxia, intelligence testing well below average across verbal and non-verbal areas, and adaptive behaviour below age level in several areas fit mild intellectual disability." },
      { id: "sld", label: "Specific learning disorder in maths", why: "A learning disorder affects one skill with average intelligence. Pooja is behind in every subject and in daily living skills." },
      { id: "adhd", label: "ADHD causing poor school results", why: "There is no history of inattention or restlessness across settings; her difficulties are global." },
      { id: "hypo", label: "Hypothyroidism slowing her learning", why: "Her thyroid test is normal, and the delay dates from infancy." },
      { id: "dep", label: "Depression with poor concentration", why: "She is cheerful and the problems date to infancy." },
    ],
    answer: "id",
    claims: [
      { id: "c1", doc: "opd", ok: true, text: "Walked at 2 and spoke first words at 2 and a half", why: "Global developmental delay from early childhood." },
      { id: "c2", doc: "test", ok: true, text: "Intelligence well below average across verbal and non-verbal tasks", why: "A deficit in intellectual functioning." },
      { id: "c3", doc: "test", ok: true, text: "Adaptive behaviour below age level in several areas", why: "Adaptive deficits are needed for the diagnosis." },
      { id: "c4", doc: "school", ok: true, text: "Behind in reading, writing and maths alike", why: "A global, not a specific, difficulty." },
      { id: "c5", doc: "lab", ok: true, text: "Thyroid normal", why: "Rules out an underactive thyroid, a look-alike on the list." },
      { id: "c6", doc: "fam", ok: false, text: "Her brother is quicker", why: "Not a criterion." },
      { id: "c7", doc: "int", ok: false, text: "Likes drawing and is cheerful", why: "Strengths to build on, not criteria." },
      { id: "c9", doc: "rx", ok: false, text: "Takes a brain tonic syrup", why: "A treatment tried before; it says nothing about the diagnosis." },
    ],
    chain: [
      { doc: "Developmental history", finding: "Delayed milestones, possible birth asphyxia", meaning: "Onset in the developmental period." },
      { doc: "Testing", finding: "Low intelligence and adaptive scores", meaning: "Both criteria for intellectual disability." },
      { doc: "Teacher", finding: "Behind in everything", meaning: "Global, not specific." },
      { doc: "Medical tests", finding: "Normal thyroid, hearing and vision", meaning: "No reversible cause." },
    ],
    risk: "Vulnerability to exploitation and abuse, teasing in the neighbourhood. Ask about safety and teach body safety in simple words.",
    formulation: [
      "Predisposing: possible birth asphyxia.",
      "Precipitating: rising school demands.",
      "Perpetuating: a mainstream class without support, teasing, a tonic instead of help.",
      "Protective: a loving mother, cheerful nature, self-care skills.",
      "Presenting: failing Class 4 and 5.",
    ],
    plan: [
      "Explain the result kindly: she learns more slowly and needs a different pace, it is not her fault.",
      "Help the family apply for the disability certificate and benefits under the disability law.",
      "Individual education plan or special education support; life skills such as money and travel.",
      "Body safety teaching and a plan against teasing.",
    ],
    errors: [
      "Calling it a learning disorder without testing intelligence and adaptive skills.",
      "Relying on an IQ score without adaptive behaviour.",
      "Giving tonics instead of a learning plan.",
    ],
  },
  {
    id: "cf-30",
    title: "Tummy aches on Mondays",
    patient: "Ishaan Mehta, 11, Class 6",
    setting: "Paediatric OPD and psychology, Chennai",
    topic: "child",
    level: 2,
    opening: [
      "Referral from the paediatrician: 'Recurrent abdominal pain on school mornings for three months. Ultrasound and bloods normal.'",
      "Ishaan, quietly: 'I want to stay at home with Mumma.'",
    ],
    moves: 5,
    docs: [
      { id: "fam", kind: "family", title: "Talk with his mother", from: "Psychology intern", key: true, lines: [
        "'The pain starts at breakfast on school days. On Sundays and holidays it never comes.'",
        "'Since my accident in July he follows me to the bathroom and calls me ten times from school.'",
        "'He will not sleep in his own room now.'",
      ] },
      { id: "int", kind: "interview", title: "Interview with Ishaan", from: "Psychology intern", key: true, lines: [
        "'When I am at school I keep thinking Mumma will get hurt again. I see the scooter falling.'",
        "Asked about school: likes his friends and teachers; no one is unkind.",
        "No thoughts of self-harm.",
      ] },
      { id: "lab", kind: "lab", title: "Medical tests", from: "Paediatrics", lines: [
        "Ultrasound abdomen normal. Blood counts, urine and stool tests normal. Weight steady.",
      ] },
      { id: "school", kind: "school", title: "Class teacher's note", from: "Class teacher", lines: [
        "'Missed 20 days this term. When he comes, he is fine by lunch.'",
      ] },
      { id: "scale", kind: "scale", title: "Questionnaire scores", from: "Psychology intern", lines: [
        "High on separation items; social and general worry items low.",
      ] },
      { id: "old", kind: "old-notes", title: "Emergency card", from: "Mother's file", lines: [
        "July: mother admitted overnight after a scooter fall; Ishaan saw it.",
      ] },
      { id: "rx", kind: "rx", title: "Previous slip", from: "Family doctor", lines: [
        "'Antacid syrup and probiotic sachets.'",
      ] },
    ],
    options: [
      { id: "sep", label: "Separation anxiety disorder", why: "Right. Excessive fear of harm to his mother since her accident, reluctance to be apart (school, sleeping alone), repeated calls, and body complaints on school days but not weekends, for over a month, fit separation anxiety disorder." },
      { id: "gi", label: "A gut disorder causing pain", why: "Tests are normal, his weight is steady and the pain follows the school-day pattern." },
      { id: "sad", label: "Social anxiety at school", why: "He likes his friends and teachers; his fear is about being away from his mother." },
      { id: "ptsd", label: "PTSD after the accident", why: "He saw a frightening event and has an image of it, which should be watched, but the main pattern is fear of separation rather than avoidance of reminders and hyperarousal." },
      { id: "bully", label: "School refusal from bullying", why: "He reports no unkindness, and the teacher sees him settle by lunch." },
    ],
    answer: "sep",
    claims: [
      { id: "c1", doc: "fam", ok: true, text: "Pain only on school mornings, never on Sundays", why: "Body complaints tied to separation." },
      { id: "c2", doc: "int", ok: true, text: "Keeps thinking his mother will get hurt again", why: "Fear of harm to an attachment figure." },
      { id: "c3", doc: "fam", ok: true, text: "Will not sleep in his own room, calls ten times from school", why: "Reluctance to be apart." },
      { id: "c4", doc: "scale", ok: true, text: "High separation items, low social items", why: "Measured support." },
      { id: "c5", doc: "lab", ok: true, text: "Ultrasound normal", why: "Rules out a gut disorder, a look-alike on the list." },
      { id: "c6", doc: "rx", ok: false, text: "Antacid and probiotics", why: "This tells you nothing about which diagnosis fits." },
      { id: "c7", doc: "school", ok: false, text: "Missed 20 days", why: "Impairment, not a criterion." },
      { id: "c9", doc: "school", ok: false, text: "Fine by lunch when he comes", why: "Seen in several kinds of school worry, so it does not decide." },
    ],
    chain: [
      { doc: "Emergency card", finding: "He saw his mother's scooter fall", meaning: "The trigger." },
      { doc: "Mother", finding: "Following, calling, not sleeping alone; pain only on school days", meaning: "Separation fear with body symptoms." },
      { doc: "Interview", finding: "Fear she will be hurt; likes school", meaning: "Separation anxiety, not school problems." },
      { doc: "Medical tests", finding: "Normal", meaning: "No gut disease." },
    ],
    risk: "Low risk. Watch for growing school absence and for trauma symptoms from the accident.",
    formulation: [
      "Predisposing: a close, anxious bond.",
      "Precipitating: seeing his mother hurt in July.",
      "Perpetuating: staying home on pain days, reassurance calls, sleeping in her room.",
      "Protective: likes school, a caring mother and teacher.",
      "Presenting: Monday tummy aches.",
    ],
    plan: [
      "Explain the link between worry and tummy pain to the family.",
      "CBT with graded separation and a steady return to school, with the teacher's help.",
      "Coach his mother to reassure once, calmly, and to praise brave steps.",
    ],
    errors: [
      "More gut tests and medicines.",
      "Letting him stay home on pain days.",
      "Missing the accident as the trigger.",
    ],
  },
];
