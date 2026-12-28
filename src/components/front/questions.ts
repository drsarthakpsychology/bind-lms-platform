import { page } from "./menu";
import { NOT_RCI, RECORDINGS, SUPERVISED } from "./words";
import type { FrontView } from "@/lib/front/facts";

/**
 * EVERY QUESTION of the public website, each once, answered in at most two
 * short sentences; the first one IS the answer (Kavya, 28 December 2026). Shown on /questions,
 * some of them also on their own page; searched by public/front/find.js.
 *
 * Rules: an answer only from what we know (content.ts, content/policies, the
 * facts Kavya changes himself). No price, no college name, no seat number: that
 * stands on /fees only. What we do not know is not here: the search then offers
 * "Ask Kavya", and the open points stand in missing-facts.md for him.
 * `say`: other words people type, also in Hindi written with English letters.
 */
export type Question = { id: string; q: string; a: string; say?: string; go?: { href: string; label: string } };
export type Group = { id: string; title: string; items: Question[] };

/** A link to a page has the name of the menu (./menu.ts). */
const to = (href: string) => ({ href, label: page(href)!.word });
const GO = {
  how: to("/psychology-internship"),
  syllabus: to("/syllabus"),
  online: to("/online"),
  fees: to("/fees"),
  dates: { href: "/fees#dates", label: "The dates" },
  refund: { href: "/policies/refund", label: "The refund policy" },
  certificate: to("/certificate"),
  ask: { href: "/certificate#ask-your-college", label: "The message for your college" },
  doctors: to("/doctors"),
  parents: to("/parents"),
  free: { href: "/free", label: "Free self-checks" },
  help: { href: "/free/help", label: "Who to see" },
  games: { href: "/free#games", label: "Play the games" },
  app: { href: "/app", label: "The app" },
  colleges: to("/colleges"),
  privacy: { href: "/policies/privacy", label: "The privacy policy" },
};

export function questionGroups(v: FrontView): Group[] {
  return [
    {
      id: "me", title: "Is this for me?", items: [
        { id: "what", q: "What is VIBHA?", a: "A school for practical psychology. In Ahmedabad, and online.", say: "about who are you institute kya hai", go: GO.how },
        { id: "what-internship", q: "What is this internship?", a: "Real practice in psychology. You interview patients in person, or join live discussions online.", say: "psychology internship clinical training programme course ahmedabad", go: GO.how },
        { id: "watch", q: "Will I only watch?", a: "No. You interview patients, in person.", say: "observership observe observation shadowing practical hands on", go: GO.how },
        { id: "degree", q: "Can I join without a degree?", a: "Yes. You need no degree and no experience.", say: "qualification eligibility eligible requirement background who can join 12th arts commerce science" },
        { id: "first-year", q: "I am still in my first year. Is it too early?", a: "Not at all. You can join from 16.", say: "beginner bachelor ba ma msc student early fresher" },
        { id: "graduate", q: "I have my degree but never sat with a patient. Is it for me?", a: "Yes. In person, you start with your first interview.", say: "graduate masters after ma mphil finished" },
        { id: "working", q: "I work in another field. Can I join?", a: "Yes. Every field is welcome.", say: "job professional career change non psychology teacher hr engineer" },
        { id: "counsellor", q: "I am already a doctor or a counsellor. What is in it for me?", a: "Therapy planning and counselling, on top of what you know.", say: "therapist nurse physician mbbs" },
        { id: "age", q: "Is there an age limit?", a: "From 16, with no upper limit. Under 18, a parent or guardian must agree.", say: "old minor 17 18 umar years minimum maximum" },
        { id: "college-difference", q: "How is it different from my college?", a: "College gives you the theory. Here, in person, you practise it.", say: "compare better syllabus theory practical", go: { href: "/psychology-internship#different", label: "See it side by side" } },
        { id: "cheaper", q: "There are cheaper internships. Why this one?", a: "Here, in person, you interview patients yourself. A psychiatrist or a clinical psychologist corrects you.", say: "expensive costly mehenga other compare worth" },
        { id: "scared", q: "I am scared of saying something wrong. What then?", a: "You are never alone with a patient. In person, your group and a psychiatrist are in the room.", say: "nervous afraid shy mistake wrong introvert fear dar" },
        { id: "language", q: "In which language do you teach?", a: "English and Hindi, mixed.", say: "hindi english medium bhasha speak" },
        { id: "not-sent", q: "Can I come in person if my college did not send me?", a: "Yes. The patient sessions are open to every student.", say: "alone independent own individual without college sent" },
        { id: "only-internship", q: "Can I do only the internship?", a: "Yes. With a batch, or on its own.", say: "without course separate short" },
        { id: "track", q: "Is there a short way and a long way?", a: "Yes. From a few weeks to three months or more.", say: "duration length weeks month track short crash" },
        { id: "how-many", q: "How many students are there?", a: "30 to 60 in a batch. In person, five in a group.", say: "batch size class strength crowd group" },
        { id: "where", q: "Where are you?", a: `${v.address ?? "M2, Mahakant Complex, Ellisbridge, Paldi, Ahmedabad, Gujarat 380007"}. And online.`, say: "address location place kahan map near ahmedabad gujarat paldi ellisbridge direction" },
        { id: "workshops", q: "Do you also give workshops?", a: `Yes, 4-hour workshops at colleges.${v.workshops ? ` More than ${v.workshops.toLocaleString("en-IN")} students joined one.` : ""}`, say: "seminar event session at my college one day" },
      ],
    },
    {
      id: "patients", title: "Patients", items: [
        { id: "real", q: "Do I meet real patients?", a: "Yes, in person in Ahmedabad. You interview them yourself.", say: "clinical exposure actual client mareez hospital opd", go: GO.how },
        { id: "session", q: "What happens in one session?", a: "In person, two of you interview and all five plan. A psychiatrist or a clinical psychologist corrects it.", say: "how does it work day process steps", go: GO.how },
        { id: "alone", q: "Am I ever alone with a patient?", a: "No, never. In person, a psychiatrist is always in the room.", say: "single one to one akele safe" },
        { id: "who-supervises", q: "Who supervises me with the patient?", a: `In person, ${SUPERVISED}`, say: "mentor supervisor guide", go: GO.doctors },
        { id: "consent", q: "Do the patients agree to this?", a: "Yes. Every patient agrees before students join, in person.", say: "consent permission ethical privacy" },
        { id: "cases", q: "How many patients will I see?", a: "More hours, more patients. In person, everyone in your group gets equal turns.", say: "number cases count kitne" },
        { id: "session-long", q: "How long is one patient session?", a: "It has no fixed length.", say: "duration minutes long one session" },
        { id: "patient-language", q: "Which language do the patients speak?", a: "English, Hindi or Gujarati.", say: "hindi gujarati english bhasha" },
        { id: "no-gujarati", q: "I speak no Gujarati. Can I still come?", a: "Yes. Your group helps you.", say: "language gujarati nahi aati know" },
        { id: "young-patients", q: "Do I see children too?", a: "Sometimes. In person, most patients are adults.", say: "child kids patients age" },
        { id: "wear", q: "What do I wear?", a: "A white coat, in person. You bring your own.", say: "clothes dress code uniform apron lab coat" },
        { id: "whose", q: "Whose cases do you discuss?", a: "The doctor's own. The doctor who saw the patient leads.", say: "real case discussion fake" },
        { id: "first-words", q: "What do I say to my first patient?", a: "You learn it before you start. For example: “Tell me what has brought you here today.”", say: "start interview begin opening case history" , go: GO.syllabus },
        { id: "write", q: "What do I write after a patient?", a: "A case sheet. In person, it comes back corrected.", say: "case paper report history format file documentation mse", go: { href: "/psychology-internship#one-case", label: "See an example" } },
        { id: "angry", q: "What if a patient gets angry?", a: "You calm the person with words and call for help. In person, you are never alone with a patient.", say: "violent aggressive dangerous agitated fight", go: { href: "/syllabus#what-do-you-do-when", label: "What do you do when" } },
        { id: "wants-to-die", q: "What if a patient says they want to die?", a: "You stay with the person and call the psychiatrist at once. You learn to ask directly and calmly, and to make a safety plan together.", say: "suicide suicidal risk crisis self harm", go: { href: "/syllabus#what-do-you-do-when", label: "What do you do when" } },
        { id: "family", q: "What if the family answers for the patient?", a: "You hear both sides. The patient stays at the centre.", say: "parents relatives speaks" },
        { id: "prescribe", q: "Do I give medicines?", a: "No. The psychiatrist decides about medicines.", say: "prescribe prescription drugs tablets dawai" },
        { id: "tell-friends", q: "May I tell others about a patient?", a: "No, never. Not a name, and no detail that shows who it is.", say: "confidential confidentiality secret share social media post" },
      ],
    },
    {
      id: "online", title: "Online", items: [
        { id: "is-online", q: "Is it online?", a: "Both. Online from anywhere, or in person in Ahmedabad.", say: "internship offline mode remote ghar se work from home distance hybrid", go: GO.online },
        { id: "change", q: "Can I change between online and in person later?", a: "Yes, if a seat is free.", say: "switch shift move mode batch" },
        { id: "online-gets", q: "I join online. What do I get?", a: "Live discussions every weekend, assignments with feedback, and our app. You can earn the same certificate and letter.", say: "included benefit", go: GO.online },
        { id: "online-patients", q: "Do I meet patients online?", a: "Patients are in person, in Ahmedabad. Online, you discuss cases live with a psychiatrist.", say: "video call real", go: GO.online },
        { id: "visit", q: "I join online. Can I visit you in person?", a: "Ask us. We try to make it possible.", say: "come one day offline few days ahmedabad" },
        { id: "online-certificate", q: "Do online students get the same certificate?", a: "Yes, the same certificate and letter. They say that you joined online.", say: "different valid", go: GO.certificate },
        { id: "online-college", q: "Do colleges accept an online internship?", a: "Yes. So far, every college has accepted it.", say: "valid count university", go: GO.ask },
        { id: "online-hours", q: "Do the online discussions count as hours?", a: "Yes, every one.", say: "internship hour count" },
        { id: "online-ask", q: "Can I ask questions online?", a: "Yes, live, to the psychiatrist.", say: "doubt interact speak mic" },
        { id: "online-week", q: "How many hours a week is it online?", a: "It changes from week to week. Saturday and Sunday, from 8 am onwards.", say: "weekly time per week" },
        { id: "abroad", q: "I live outside India. Can I join?", a: "Yes, online. Saturday and Sunday, from 8 am India time.", say: "abroad foreign country nri overseas international" },
        { id: "online-how", q: "How do I join a discussion?", a: "Live on your screen, on a service such as Zoom. You get your sign-in when you have joined.", say: "zoom link meet laptop phone class" },
        { id: "online-missed", q: "I missed a live discussion. What now?", a: `Watch the recording in the app. It stays ${RECORDINGS}.`, say: "recording recorded replay absent" },
      ],
    },
    {
      id: "fees", title: "Fees and dates", items: [
        { id: "cost", q: "What does it cost?", a: "Tell us your hours. You get your exact fee on WhatsApp.", say: "fee fees internship course price charges money paisa kitna kitni amount cost rate", go: GO.fees },
        { id: "no-price", q: "Why is there no price on the website?", a: "Your fee fits your college and your hours. You get it on WhatsApp.", say: "hidden not shown list" },
        { id: "gst", q: "Is GST included?", a: "Yes. GST is included.", say: "tax extra" },
        { id: "extra", q: "Is anything extra later?", a: "Only a new copy of a certificate may cost a small fee. In person, you bring your own white coat.", say: "hidden charges additional cost" },
        { id: "parts", q: "Can I pay in parts?", a: "Yes, through your bank (EMI), if it offers it.", say: "emi installment instalment monthly split loan kist", go: GO.fees },
        { id: "pay", q: "How can I pay?", a: "UPI, bank transfer, card or cash.", say: "upi gpay google pay phonepe paytm card cash bank transfer neft method payment" },
        { id: "discount", q: "Is there a discount?", a: "Yes, when 3 or more friends join together.", say: "scholarship concession offer group friends waiver less" },
        { id: "included-person", q: "What is included in person?", a: "Patient sessions, corrected case papers, weekend discussions, assignments and our app.", say: "get offline include", go: GO.fees },
        { id: "refund", q: "Can I get my money back?", a: "No. Fees are not refundable once paid. If we cancel a batch before it starts and offer no other, you get the full amount back.", say: "refund return cancel cancellation leave quit wapas", go: GO.refund },
        { id: "postpone", q: "What if you move the start date?", a: "You get a seat on the new date. Or ask us to keep your fee for a later batch within twelve months.", say: "postponed delay delayed shifted changed", go: GO.refund },
        { id: "twice", q: "I was charged twice, or got no seat. What now?", a: "Write to us within seven days with the payment number. A double payment comes back in full.", say: "duplicate payment failed debited deducted", go: GO.refund },
        { id: "transfer", q: "Can a friend take my seat?", a: "Only if we agree in writing.", say: "transfer give someone else swap" },
        { id: "start", q: "When does it start?", a: v.full ? `${v.start}. Ask for the next one.` : v.start ? `${v.start}.` : "Ask us for the next start.", say: "date batch next begin kab january february admission open last date deadline", go: GO.dates },
        { id: "seats", q: "Is there still a seat for me?", a: v.full ? "This batch is full. Ask for the next one." : "Ask Kavya. It is yours when you pay and we confirm it by email.", say: "vacancy available how many seat full left", go: GO.dates },
        { id: "join", q: "How do I join?", a: "Write on WhatsApp or call. You pay, and we confirm your seat by email.", say: "apply application admission register registration enrol enroll process form steps", go: GO.fees },
        { id: "invoice", q: "Do I get a bill?", a: "Yes, an invoice with GST, in your name.", say: "receipt invoice proof payment" },
        { id: "talk-first", q: "Can I talk to somebody before I pay?", a: `Yes. Call ${v.phone.text} or write on WhatsApp.`, say: "call speak contact us enquiry counsellor help phone number email mail id" },
        { id: "look", q: "Can I look before I pay?", a: "Yes. A short visit is free.", say: "trial demo visit see place tour" },
      ],
    },
    {
      id: "college", title: "Certificate and college", items: [
        { id: "certificate", q: "Do I get a certificate?", a: "Yes, when you finish your work and pass. Dr. Sarthak Dave, MD Psychiatry, signs it.", say: "certification proof signed", go: GO.certificate },
        { id: "valid", q: "Is the certificate valid?", a: "It is your proof of this training, signed by Dr. Sarthak Dave, MD Psychiatry, with its own number.", say: "recognised recognized genuine approved government authentic legit asli", go: { href: "/questions#q-rci", label: "Is it recognised by RCI?" } },
        { id: "letter", q: "What is the internship letter?", a: "Your dates, your hours and what you did, for your college. You earn it with good conduct.", say: "experience offer letter lor bonafide recommendation completion document", go: GO.certificate },
        { id: "letter-change", q: "My college needs special words in the letter. Is that possible?", a: "Tell us what it needs. We try to add it.", say: "format customise custom logbook stamp" },
        { id: "accept", q: "Will my college accept it?", a: "Yes. So far, every college has.", say: "university valid approve count credit marks letter", go: GO.ask },
        { id: "ignou", q: "Does it count for IGNOU?", a: "One IGNOU study centre has accepted our letter. Send yours our message.", say: "240 hours mapc open university distance practicum", go: GO.ask },
        { id: "rci", q: "Is it recognised by RCI?", a: `No. ${NOT_RCI}`, say: "rehabilitation council india licence license registration ugc degree diploma", go: GO.certificate },
        { id: "practise-after", q: "Can I work as a clinical psychologist afterwards?", a: "Not with this alone: in India that needs an RCI registration.", say: "therapist career open clinic practice licence" },
        { id: "hours", q: "How many hours can I do?", a: "From 30 to 400 and more. You choose.", say: "15 30 60 90 120 180 240 300 400 internship hour days ghante", go: GO.certificate },
        { id: "more-hours", q: "Can I add more hours later?", a: "Yes. Add hours, or join a second batch.", say: "extend increase again repeat" },
        { id: "earn", q: "How do I earn the certificate?", a: "Attend, hand in your work, and pass. At least half of the live sessions must be live.", say: "requirement criteria attendance pass complete", go: GO.certificate },
        { id: "exam", q: "Is there an exam?", a: "Yes, a written one, and your portfolio.", say: "test final assessment paper marks viva", go: GO.certificate },
        { id: "fail", q: "What if I fail the last test?", a: "You try again, free. We show you first what was missing.", say: "failed fail reattempt second chance not pass" },
        { id: "when-certificate", q: "When does the certificate come?", a: "Usually within thirty days after the results. On paper in person, as a PDF online.", say: "kab when how long delivery hard copy download" },
        { id: "wrong-name", q: "My name is wrong on the certificate. What now?", a: "We make you a new one. A small fee may apply.", say: "correction spelling lost duplicate reissue mistake" },
        { id: "check", q: "Can somebody check my certificate?", a: "Yes. Every certificate has its own number.", say: "verify verification fake employer genuine" },
        { id: "for-colleges", q: "We are a college. Can you take our students?", a: "Yes, in person or online. Call Kavya Bothra.", say: "40 50 100 students many bulk send group partner tie up mou collaboration institution university professor faculty", go: GO.colleges },
        { id: "permission", q: "My college wants to talk to you first. Who is that?", a: `Kavya Bothra, Chief Operating Officer. Call ${v.phone.text}.`, say: "authorisation permission approval noc contact person hod" },
      ],
    },
    {
      id: "teaching", title: "Doctors and teaching", items: [
        { id: "who-teaches", q: "Who teaches me?", a: "Dr. Sarthak Dave, MD Psychiatry, leads. More psychiatrists and specialists teach with him.", say: "faculty teacher trainer doctor mentor sir madam", go: GO.doctors },
        { id: "corrects", q: "Who corrects my work?", a: "A psychiatrist or a clinical psychologist, in person. Online, you get written feedback.", say: "feedback check review supervise", go: GO.doctors },
        { id: "learn", q: "What will I learn?", a: "Clinical, child and neuropsychology, testing, therapies, medicines and more. 18 modules in all.", say: "syllabus curriculum topics subjects modules content course", go: GO.syllabus },
        { id: "disorders", q: "Which disorders do you teach?", a: "Those of mood, anxiety, psychosis, personality, trauma, eating and addiction. Also those of children and older people.", say: "illness disease mental ptsd psychopathology", go: GO.syllabus },
        { id: "therapies", q: "Which therapies do you teach?", a: "An introduction to 18, from several schools. You also learn to combine them.", say: "therapy counselling psychotherapy cbt dbt training", go: GO.syllabus },
        { id: "mse", q: "Do you teach the mental status examination?", a: "Yes, all ten parts, from appearance to judgement.", say: "mse mental state history taking case", go: { href: "/syllabus#module-2", label: "See the module" } },
        { id: "tests", q: "Do you teach psychological tests?", a: "Yes: how to choose, give and score them, and write up the result.", say: "psychometric assessment phq gad rorschach tat mmpi wechsler iq", go: { href: "/syllabus#module-4", label: "See the module" } },
        { id: "why-medicines", q: "Why learn medicines if I will not prescribe?", a: "A prescription tells you the likely diagnosis and what to watch for.", say: "pharmacology drugs psychopharmacology", go: { href: "/syllabus#module-7", label: "See the module" } },
        { id: "children", q: "Do you teach about children?", a: "Yes: the parent interview, ADHD, autism and learning disability.", say: "child kids developmental adhd autism school", go: { href: "/syllabus#module-14", label: "See the module" } },
        { id: "forensic", q: "Do you teach forensic psychology?", a: "Yes: fitness to stand trial, risk, reports and the law.", say: "criminal crime court law legal", go: { href: "/syllabus#module-18", label: "See the module" } },
        { id: "hypnotherapy", q: "Do you teach hypnotherapy?", a: "Yes, an introduction: where it helps, and where it does not.", say: "hypnosis", go: { href: "/syllabus#subjects", label: "See the subjects" } },
        { id: "order", q: "In which order do I learn?", a: "From module 1 to 18. First the interview, later disorders, medicines and therapies.", say: "weeks plan schedule sequence", go: GO.syllabus },
        { id: "assessed", q: "How do you know that I am getting better?", a: "From your work. You get written feedback every week.", say: "assessment marks progress homework evaluation grading", go: GO.certificate },
        { id: "own-practice", q: "Do you teach how a practice is run?", a: "Yes: fees, records, referrals and honest promotion.", say: "private clinic business career start my own practice" , go: { href: "/syllabus#subjects", label: "See the subjects" } },
        { id: "runs", q: "Who runs VIBHA?", a: "Dr. Sarthak Dave leads the teaching. Kavya Bothra is the Chief Operating Officer.", say: "owner founder ceo management", go: GO.doctors },
      ],
    },
    {
      id: "time", title: "Time and leave", items: [
        { id: "when-sessions", q: "When are the patient sessions?", a: `In person on weekdays, from ${v.sessions.morning} or from ${v.sessions.evening}. You choose your days.`, say: "timing timings schedule time batch morning evening kab" },
        { id: "when-discussions", q: "When are the live discussions?", a: "On Saturday and Sunday, from 8 am onwards.", say: "timing weekend sunday saturday class lecture live" },
        { id: "how-long", q: "How long does it take?", a: "You choose your hours and your pace.", say: "duration length month finish complete kitne din" },
        { id: "with-college", q: "Can I do it beside my college?", a: "Yes. In person, you choose your days. Discussions are at the weekend.", say: "study job together manage balance work" },
        { id: "room", q: "I am from another city. Can I join?", a: "Yes. We help you find a PG. Or you join online.", say: "rehne rahne jagah kamra hostel pg stay accommodation rent flat outstation living" },
        { id: "exams", q: "What if I have exams?", a: "In person, you choose your days. Tell Kavya your exam dates.", say: "semester exam break clash" },
        { id: "leave", q: "Can I take leave?", a: "Yes. In person, up to 2 leaves a month. Ask on WhatsApp.", say: "holiday absent miss off chutti" },
        { id: "ill", q: "What if I am ill?", a: "Take medical leave. Email kavya@vibhapsychology.com, with a recent medical certificate.", say: "sick medical fever hospital" },
        { id: "long-break", q: "What if I must stop for a longer time?", a: "Write to us early, with proof of why. We may give you more time or a place in a later batch.", say: "pause break emergency defer continue later" },
        { id: "half", q: "How much must I attend?", a: "At least half of the live sessions, live. Watch the others as recordings.", say: "attendance minimum percent 50 compulsory mandatory" },
        { id: "late", q: "What if I hand in work late?", a: "It may be refused or get fewer marks. Ill on the day of a test? Ask for a new date within seven days.", say: "deadline submission assignment extension" },
      ],
    },
    {
      id: "safety", title: "Safety", items: [
        { id: "safe", q: "Is it safe?", a: "Yes. In person, you are always in a group, with a psychiatrist in the room.", say: "security girls women daughter danger", go: GO.parents },
        { id: "women", q: "Are there other women?", a: "Yes. Most of our students are women.", say: "girls female ladies ladki safe", go: GO.parents },
        { id: "call", q: "Whom can I call if something happens?", a: `Kavya, day and night, for something urgent about your internship: ${v.phone.text}. This is not crisis help. In danger, call 112.`, say: "emergency help night urgent number" },
        { id: "parents", q: "What can I show my parents?", a: "Our page for parents. Safety, who leads, and whom to call.", say: "mother father mummy papa family permission convince", go: GO.parents },
        { id: "under-18", q: "I am under 18. What do I need?", a: "A parent or guardian must agree before you join. You must be 16 or over.", say: "minor 16 17 consent guardian" },
        { id: "harassment", q: "What if somebody treats me badly?", a: "Tell Kavya: call him, or write to kavya@vibhapsychology.com. It stays private, and nobody may punish you for it.", say: "harassment bullying complaint report abuse ragging misbehave", go: { href: "/policies/code-of-conduct", label: "The code of conduct" } },
        { id: "complaint", q: "How do I complain?", a: "Write to kavya@vibhapsychology.com. You hear from us within 48 hours.", say: "grievance problem unhappy consumer", go: { href: "/policies/grievance", label: "How complaints work" } },
        { id: "data", q: "What happens with my data?", a: "We keep it private. In person, your patient team can see your number.", say: "privacy personal information cookies tracking spam", go: GO.privacy },
        { id: "therapy-for-me", q: "I need help myself. Is this for me?", a: "No, the course is training. To talk to someone now, call Tele-MANAS 14416, free, day and night. In danger, call 112.", say: "depressed anxious counselling therapy session patient appointment treatment helpline sad", go: GO.help },
      ],
    },
    {
      id: "app", title: "The app", items: [
        { id: "app", q: "What is in the app?", a: "Your days, cases, recordings and tasks.", say: "application software features platform lms", go: GO.app },
        { id: "phone", q: "Does it work on my phone?", a: "Yes. iPhone, Android or laptop.", say: "ios iphone android download play store laptop computer browser install", go: GO.app },
        { id: "login", q: "How do I sign in?", a: "With the email you were invited with.", say: "login password account access", go: { href: "/login", label: "Log in" } },
        { id: "practise", q: "Can I practise without a patient?", a: "Yes, in our app. A new case every day.", say: "practice game quiz simulation case", go: { href: "/free#games", label: "Play the games" } },
        { id: "try-free", q: "Can I try something free first?", a: "Yes. Games, self-checks and calm exercises. No sign-up.", say: "demo trial sample free test", go: GO.games },
        { id: "self-check", q: "What are the free self-checks?", a: "Questionnaires clinicians use. They cannot diagnose, and your answers stay on your phone.", say: "phq gad mood depression anxiety stress quiz personality adhd breathing meditation", go: GO.free },
        { id: "record", q: "May I record or share the videos?", a: "No. You would lose your seat, with no refund.", say: "screenshot download piracy screen share" },
        { id: "share-login", q: "Can I share my sign-in with a friend?", a: "No. It is for one person.", say: "password sharing account two" },
      ],
    },
    {
      id: "after", title: "After it", items: [
        { id: "keep", q: "What do I keep afterwards?", a: "Your batch's Discord community, and invitations to later VIBHA discussions.", say: "access lifetime after completion material", go: GO.how },
        { id: "recordings", q: "How long can I watch the recordings?", a: `${RECORDINGS.charAt(0).toUpperCase()}${RECORDINGS.slice(1)}.`, say: "recording access validity video" },
        { id: "community", q: "Do I stay in touch with the others?", a: "Yes, on Discord: your batch and the team.", say: "alumni network group community friends whatsapp" },
        { id: "job", q: "Do you promise me a job?", a: "No. You take practice, corrections and your papers with you.", say: "placement career salary stipend employment naukri paid" },
        { id: "paid", q: "Am I paid during the internship?", a: "No. It is training, with a fee.", say: "stipend salary earn" },
        { id: "delete", q: "Can I delete my account later?", a: "Yes, in the app or by email. Certificates we issued stay on record.", say: "remove data erase", go: { href: "/delete-account", label: "Delete my account" } },
      ],
    },
  ];
}
