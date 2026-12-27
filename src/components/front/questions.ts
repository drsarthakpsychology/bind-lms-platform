import { CALL_KAVYA, RECORDINGS } from "./words";
import type { ThingId } from "./scene";
import type { FrontView } from "@/lib/front/facts";

/**
 * EVERY QUESTION of the public website, each once, answered in one to three
 * short sentences, the answer first. Shown on /questions and folded on the
 * homepage; searched by public/front/find.js.
 *
 * Rules: an answer only from what we know (content.ts, content/policies, the
 * facts Kavya changes himself). No price, no college name, no seat number: that
 * stands on /fees only. What we do not know is not here: the search then offers
 * "Ask Kavya", and the open points stand in missing-facts.md for him.
 * `say`: other words people type, also in Hindi written with English letters.
 */
export type Question = { id: string; q: string; a: string; say?: string; go?: { href: string; label: string } };
export type Group = { id: string; title: string; art: ThingId; items: Question[] };

const GO = {
  how: { href: "/psychology-internship", label: "How the clinic works" },
  syllabus: { href: "/syllabus", label: "The whole syllabus" },
  online: { href: "/online", label: "Join online" },
  fees: { href: "/fees", label: "Fees and dates" },
  dates: { href: "/fees#dates", label: "See dates and seats" },
  refund: { href: "/policies/refund", label: "The refund policy" },
  certificate: { href: "/certificate", label: "Certificate and letter" },
  ask: { href: "/certificate#ask-your-college", label: "The message for your college" },
  doctors: { href: "/doctors", label: "Meet the doctors" },
  parents: { href: "/parents", label: "The page for parents" },
  free: { href: "/free", label: "Free self-checks" },
  help: { href: "/free/help", label: "Who to see" },
  games: { href: "/free#games", label: "Play the games" },
  app: { href: "/app", label: "Get the app" },
  colleges: { href: "/psychology-internship#colleges", label: "For colleges" },
  privacy: { href: "/policies/privacy", label: "The privacy policy" },
} as const;

const NOT_RCI = "It is skills training by a private provider. It is not an RCI recognised qualification, a degree or a licence to practise.";

export function questionGroups(v: FrontView): Group[] {
  return [
    {
      id: "me", title: "Is this for me?", art: "heart", items: [
        { id: "what", q: "What is VIBHA?", a: "A school for practical psychology, in Ahmedabad and online. Psychiatrists teach you and correct your work.", say: "about who are you institute kya hai", go: GO.how },
        { id: "what-internship", q: "What is this internship?", a: "In person, you interview real patients in a small group. Online, you join live discussions with psychiatrists every weekend.", say: "psychology internship clinical training programme course ahmedabad", go: GO.how },
        { id: "watch", q: "Will I only watch?", a: "No. In person, two of you interview the patient, and all five agree on a plan.", say: "observership observe observation shadowing practical hands on", go: GO.how },
        { id: "degree", q: "Can I join without a degree?", a: "Yes. You need no degree and no experience.", say: "qualification eligibility eligible requirement background who can join 12th arts commerce science" },
        { id: "first-year", q: "I am still in my first year. Is it too early?", a: "No. You need no experience. You must be 16 or over.", say: "beginner bachelor ba ma msc student early fresher" },
        { id: "graduate", q: "I have my degree but never sat with a patient. Is it for me?", a: "Yes. You start with the first interview, and a psychiatrist corrects you.", say: "graduate masters after ma mphil finished" },
        { id: "working", q: "I work in another field. Can I join?", a: "Yes. You need no psychology background.", say: "job professional career change non psychology teacher hr engineer" },
        { id: "counsellor", q: "I am already a doctor or a counsellor. What is in it for me?", a: "Therapy planning and counselling, added to what you already know.", say: "therapist nurse physician mbbs" },
        { id: "age", q: "Is there an age limit?", a: "You must be 16 or over. Under 18, a parent or guardian must agree. There is no upper limit.", say: "old minor 17 18 umar years minimum maximum" },
        { id: "college-difference", q: "How is it different from my college?", a: "Your college gives you the theory. Here you take it to the patient, and a psychiatrist corrects you.", say: "compare better syllabus theory practical", go: { href: "/psychology-internship#different", label: "See it side by side" } },
        { id: "cheaper", q: "There are cheaper internships. Why this one?", a: "Ask every place two things: will I interview the patient myself, and who corrects me?", say: "expensive costly mehenga other compare worth" },
        { id: "scared", q: "I am scared of saying something wrong. What then?", a: "You learn how to start an interview, you are in a group, and the psychiatrist corrects you.", say: "nervous afraid shy mistake wrong introvert fear dar" },
        { id: "language", q: "In which language do you teach?", a: "English and Hindi, mixed.", say: "hindi english medium bhasha speak" },
        { id: "only-internship", q: "Can I do only the internship?", a: "Yes. Internships run with the batch or on their own.", say: "without course separate short" },
        { id: "track", q: "Is there a short way and a long way?", a: "Yes. From a few weeks to three months or more. It depends on your hours.", say: "duration length weeks month track short crash" },
        { id: "how-many", q: "How many students are there?", a: "30 to 60 in a batch. In person, you work in a group of five.", say: "batch size class strength crowd group" },
        { id: "where", q: "Where are you?", a: `${v.address ?? "M2, Mahakant Complex, Ellisbridge, Paldi, Ahmedabad, Gujarat 380007"}. And online, wherever you are.`, say: "address location place kahan map near ahmedabad gujarat paldi ellisbridge direction" },
        { id: "workshops", q: "Do you also give workshops?", a: `Yes, 4-hour workshops at colleges.${v.workshops ? ` More than ${v.workshops.toLocaleString("en-IN")} students came to them.` : ""} Ask Kavya if you want one at your college.`, say: "seminar event session at my college one day" },
      ],
    },
    {
      id: "patients", title: "Patients", art: "chairs", items: [
        { id: "real", q: "Do I meet real patients?", a: "Yes, if you come in person in Ahmedabad. You interview them yourself, under a psychiatrist's supervision.", say: "clinical exposure actual client mareez hospital opd", go: GO.how },
        { id: "session", q: "What happens in one session?", a: "Two of you interview the patient, all five agree on a plan, and the psychiatrist shows you what to change, and why.", say: "how does it work day process steps", go: GO.how },
        { id: "alone", q: "Am I ever alone with a patient?", a: "No, never. You are always in a group.", say: "single one to one akele safe" },
        { id: "who-supervises", q: "Who supervises me with the patient?", a: "Dr. Sarthak Dave, MD Psychiatry, and the psychiatrists who teach with him. A psychologist registered with RCI supervises too.", say: "mentor supervisor guide", go: GO.doctors },
        { id: "consent", q: "Do the patients agree to this?", a: "Yes. Every patient agrees before students join.", say: "consent permission ethical privacy" },
        { id: "cases", q: "How many patients will I see?", a: "It depends on your hours. In your group, everyone gets equal turns.", say: "number cases count kitne" },
        { id: "session-long", q: "How long is one patient session?", a: "There is no fixed time.", say: "duration minutes long one session" },
        { id: "patient-language", q: "Which language do the patients speak?", a: "English, Hindi and Gujarati.", say: "hindi gujarati english bhasha" },
        { id: "no-gujarati", q: "I speak no Gujarati. Can I still come?", a: "Yes. Your group helps you.", say: "language gujarati nahi aati know" },
        { id: "young-patients", q: "Do I see children too?", a: "Adults, and sometimes children.", say: "child kids patients age" },
        { id: "wear", q: "What do I wear?", a: "A white coat. You bring it yourself.", say: "clothes dress code uniform apron lab coat" },
        { id: "whose", q: "Whose cases do you discuss?", a: "Every case discussion is led by the doctor who saw the patient.", say: "real case discussion fake" },
        { id: "first-words", q: "What do I say to my first patient?", a: "You learn it first: how to sit, how to explain consent and privacy simply, and one open question, such as “Tell me what has brought you here today.”", say: "start interview begin opening case history" , go: GO.syllabus },
        { id: "write", q: "What do I write after a patient?", a: "A case sheet. The psychiatrist corrects it, and you add the case to your log.", say: "case paper report history format file documentation mse", go: { href: "/psychology-internship#one-case", label: "See an example" } },
        { id: "angry", q: "What if a patient gets angry?", a: "You learn to keep yourself and others safe, to calm the situation with words, and when to call for help.", say: "violent aggressive dangerous agitated fight", go: { href: "/syllabus#what-do-you-do-when", label: "What do you do when" } },
        { id: "wants-to-die", q: "What if a patient says they want to die?", a: "You learn to ask directly and calmly, to judge how serious the risk is, to make a safety plan together, and to bring in the psychiatrist the same day.", say: "suicide suicidal risk crisis self harm", go: { href: "/syllabus#what-do-you-do-when", label: "What do you do when" } },
        { id: "family", q: "What if the family answers for the patient?", a: "You learn to hear both sides, to keep the patient at the centre, and to protect what the patient told you in confidence.", say: "parents relatives speaks" },
        { id: "prescribe", q: "Do I give medicines?", a: "No. The psychiatrist decides about medicines.", say: "prescribe prescription drugs tablets dawai" },
        { id: "tell-friends", q: "May I tell others about a patient?", a: "No. Never a name or a detail that shows who it is, not even after the course.", say: "confidential confidentiality secret share social media post" },
      ],
    },
    {
      id: "online", title: "Online", art: "laptop", items: [
        { id: "is-online", q: "Is it online?", a: "Both. You can join online from anywhere, or come in person in Ahmedabad.", say: "offline mode remote ghar se work from home distance hybrid", go: GO.online },
        { id: "change", q: "Can I change between online and in person later?", a: "Yes, if a seat is free. You can also change between morning and evening.", say: "switch shift move mode batch" },
        { id: "online-gets", q: "I join online. What do I get?", a: "Live discussions with psychiatrists every weekend, assignments with feedback, our app, and the same certificate and letter when you earn them.", say: "included benefit", go: GO.online },
        { id: "online-patients", q: "Do I meet patients online?", a: "No. Patients are in person only.", say: "video call real", go: GO.online },
        { id: "visit", q: "I join online. Can I visit you in person?", a: "Ask us, and we try to make it possible.", say: "come one day offline few days ahmedabad" },
        { id: "online-certificate", q: "Do online students get the same certificate?", a: "Yes, the same certificate and the same letter. They say that you joined online.", say: "different valid", go: GO.certificate },
        { id: "online-college", q: "Do colleges accept an online internship?", a: "So far, colleges have accepted our online letter too. Ask yours before you pay.", say: "valid count university", go: GO.ask },
        { id: "online-hours", q: "Do the online discussions count as hours?", a: "Yes. You can reach 90 hours online in three months.", say: "internship hour count" },
        { id: "online-ask", q: "Can I ask questions online?", a: "Yes, as many as you want, live, to the psychiatrist.", say: "doubt interact speak mic" },
        { id: "online-week", q: "How many hours a week is it online?", a: "There is no fixed number. The live discussions are on Saturday and Sunday.", say: "weekly time per week" },
        { id: "abroad", q: "I live outside India. Can I join?", a: "Yes, online.", say: "abroad foreign country nri overseas international" },
        { id: "online-how", q: "How do I join a discussion?", a: "You get your sign-in after you join. The discussion is live on your screen, on an online meeting service such as Zoom.", say: "zoom link meet laptop phone class" },
        { id: "online-missed", q: "I missed a live discussion. What now?", a: "Watch the recording in the app. For the certificate, you must attend at least half of the discussions live.", say: "recording recorded replay absent" },
      ],
    },
    {
      id: "fees", title: "Fees and dates", art: "ticket", items: [
        { id: "cost", q: "What does it cost?", a: "It depends on your college, your hours, and in person or online. Tell us these three things and you get your exact fee on WhatsApp.", say: "fee fees internship course price charges money paisa kitna kitni amount cost rate", go: { href: "/fees", label: "Get my fee" } },
        { id: "no-price", q: "Why is there no price on the website?", a: "Because the fee depends on your college and your hours. We tell you yours before you decide.", say: "hidden not shown list" },
        { id: "gst", q: "Is GST included?", a: "Yes. The fee we tell you includes GST.", say: "tax extra" },
        { id: "extra", q: "Is anything extra later?", a: "Only a new copy of a certificate may cost a small fee. We tell you before. A new try at the last test is free.", say: "hidden charges additional cost" },
        { id: "parts", q: "Can I pay in parts?", a: "Only through your bank (EMI), if your bank offers it.", say: "emi installment instalment monthly split loan kist", go: GO.fees },
        { id: "pay", q: "How can I pay?", a: "By UPI, bank transfer, card or cash.", say: "upi gpay google pay phonepe paytm card cash bank transfer neft method payment" },
        { id: "discount", q: "Is there a discount?", a: "Yes, if 3 or more friends join together.", say: "scholarship concession offer group friends waiver less" },
        { id: "included-person", q: "What is included in person?", a: "Patient sessions in a group of five, case papers corrected by a psychiatrist, weekend discussions, assignments, and our app.", say: "get offline include", go: GO.fees },
        { id: "refund", q: "Can I get my money back?", a: "No. Fees are not refundable once paid. If we cancel a batch and offer no other, you get the full amount back, nothing taken away.", say: "refund return cancel cancellation leave quit wapas", go: GO.refund },
        { id: "postpone", q: "What if you move the start date?", a: "You get a seat on the new date. If it does not suit you, you may ask for a credit for a later batch within twelve months.", say: "postponed delay delayed shifted changed", go: GO.refund },
        { id: "twice", q: "I was charged twice. What now?", a: "Write to us within seven days with the payment number. We check it and refund the second payment in full.", say: "duplicate payment failed debited deducted", go: GO.refund },
        { id: "transfer", q: "Can a friend take my seat?", a: "No. A seat is for one person, unless we agree in writing.", say: "transfer give someone else swap" },
        { id: "start", q: "When does it start?", a: v.full ? `${v.start}. Ask for the next one.` : v.start ? `${v.start}. Ask us for a seat.` : "Ask us for the next start.", say: "date batch next begin kab january february admission open last date deadline", go: GO.dates },
        { id: "seats", q: "Is there still a seat for me?", a: v.full ? "This batch is full. Ask for the next one." : "The number stands with the fees and dates. A seat is yours when you pay and we confirm it by email.", say: "vacancy available how many seat full left", go: GO.dates },
        { id: "join", q: "How do I join?", a: "Write on WhatsApp or call. Kavya tells you your exact fee. You decide, and then you pay.", say: "apply application admission register registration enrol enroll process form steps", go: GO.fees },
        { id: "invoice", q: "Do I get a bill?", a: "Yes, an invoice with the GST on it, in the name you give us.", say: "receipt invoice proof payment" },
        { id: "talk-first", q: "Can I talk to somebody before I pay?", a: `Yes. Call ${v.phone.text} or write on WhatsApp. Kavya answers you himself.`, say: "call speak contact enquiry counsellor help number" },
        { id: "look", q: "Can I look before I pay?", a: "Yes. A short visit is free. Ask Kavya for a day.", say: "trial demo visit see place tour" },
      ],
    },
    {
      id: "college", title: "Certificate and college", art: "certificate", items: [
        { id: "certificate", q: "Do I get a certificate?", a: "Yes, when you attend, finish your work and pass. It is signed by Dr. Sarthak Dave, MD Psychiatry.", say: "certification proof signed", go: GO.certificate },
        { id: "valid", q: "Is the certificate valid?", a: `It is a real certificate of a private school, with its own number. ${NOT_RCI}`, say: "recognised recognized genuine approved government authentic legit asli", go: GO.certificate },
        { id: "letter", q: "What is the internship letter?", a: "A letter for your college with your name, your dates, your hours and what you did. It is based on your conduct, so it is not automatic.", say: "experience letter completion document", go: GO.certificate },
        { id: "letter-change", q: "My college needs special words in the letter. Is that possible?", a: "Tell us what your college needs. We try to add it.", say: "format customise custom logbook stamp" },
        { id: "accept", q: "Will my college accept it?", a: "So far, our students' colleges have accepted our internship letter. Every college has its own rules, so ask yours before you pay.", say: "university valid approve count credit marks", go: GO.ask },
        { id: "ignou", q: "Does it count for IGNOU?", a: "An IGNOU study centre has accepted our letter. Ask yours too, before you pay.", say: "240 hours mapc open university distance practicum", go: GO.ask },
        { id: "rci", q: "Is it recognised by RCI?", a: `No. ${NOT_RCI}`, say: "rehabilitation council india licence license registration ugc degree diploma", go: GO.certificate },
        { id: "practise-after", q: "Can I work as a clinical psychologist afterwards?", a: "Not with this alone. In India that needs an RCI registration, and our course does not give one.", say: "therapist career open clinic practice licence" },
        { id: "hours", q: "How many hours can I do?", a: "90 to 400 hours and more. 180 hours take about 3 months. Ask your college how many you need.", say: "90 120 180 240 300 400 internship hour ghante", go: GO.certificate },
        { id: "more-hours", q: "Can I add more hours later?", a: "Yes. You can add hours or join a second batch.", say: "extend increase again repeat" },
        { id: "earn", q: "How do I earn the certificate?", a: "Attend at least half of the live sessions, watch the recordings of the rest, hand in every assignment, and pass the final assessment. You must also have paid the whole fee and kept to the code of conduct.", say: "requirement criteria attendance pass complete", go: GO.certificate },
        { id: "exam", q: "Is there an exam?", a: "Yes, a written final exam, the same online and in person, and your portfolio.", say: "test final assessment paper marks viva", go: GO.certificate },
        { id: "fail", q: "What if I fail the last test?", a: "Everybody can try again, and it is free. We show you first what was missing.", say: "failed fail reattempt second chance not pass" },
        { id: "when-certificate", q: "When does the certificate come?", a: "Usually within thirty days after the results. In person you get it on paper, online as a PDF by email.", say: "how long delivery hard copy download" },
        { id: "wrong-name", q: "My name is wrong on the certificate. What now?", a: `Write to us, and we make a new one. A small fee may apply. Please check your name when you join.`, say: "correction spelling lost duplicate reissue mistake" },
        { id: "check", q: "Can somebody check my certificate?", a: "Yes. Every certificate has its own number, and we can confirm it.", say: "verify verification fake employer genuine" },
        { id: "for-colleges", q: "We are a college. Can you take our students?", a: "Yes, in person or online, with a fee for your college and by the number of students. Call Kavya Bothra.", say: "partner tie up mou collaboration institution university professor faculty", go: GO.colleges },
        { id: "permission", q: "My college wants to talk to you first. Who is that?", a: `Kavya Bothra, Chief Operating Officer. Call ${v.phone.text}.`, say: "authorisation permission approval noc contact person hod" },
      ],
    },
    {
      id: "teaching", title: "Doctors and teaching", art: "stethoscope", items: [
        { id: "who-teaches", q: "Who teaches me?", a: "Dr. Sarthak Dave, MD Psychiatry, leads. More psychiatrists and specialists teach with him.", say: "faculty teacher trainer doctor mentor sir madam", go: GO.doctors },
        { id: "corrects", q: "Who corrects my work?", a: "A psychiatrist corrects your case papers and your plan, and tells you why.", say: "feedback check review supervise", go: GO.doctors },
        { id: "learn", q: "What will I learn?", a: "To interview, to examine the mental state, to tell disorders apart, to plan therapy, to know common medicines, and to write it all up. There are 18 modules.", say: "syllabus curriculum topics subjects modules content course", go: GO.syllabus },
        { id: "disorders", q: "Which disorders do you teach?", a: "Depression, anxiety and panic, bipolar disorder, schizophrenia, OCD, personality disorders, addiction, ADHD and autism, trauma, eating disorders, dementia and delirium.", say: "illness disease mental ptsd psychopathology", go: GO.syllabus },
        { id: "therapies", q: "Which therapies do you teach?", a: "18 of them, such as CBT, REBT, DBT, ACT, exposure and Gestalt, and how to combine them for one patient.", say: "therapy counselling psychotherapy cbt dbt training", go: GO.syllabus },
        { id: "mse", q: "Do you teach the mental status examination?", a: "Yes, all ten parts of it, from appearance to judgement, together with the full interview.", say: "mse mental state history taking case", go: { href: "/syllabus#module-2", label: "See the module" } },
        { id: "tests", q: "Do you teach psychological tests?", a: "Yes: choosing, giving and scoring a test, and writing up the result. The batch decides by a poll which tests, and how deeply.", say: "psychometric assessment phq gad rorschach tat mmpi wechsler iq", go: { href: "/syllabus#module-4", label: "See the module" } },
        { id: "why-medicines", q: "Why learn medicines if I will not prescribe?", a: "A prescription tells you the likely diagnosis and what to watch for, and lets you work with psychiatrists as part of the team.", say: "pharmacology drugs psychopharmacology", go: { href: "/syllabus#module-7", label: "See the module" } },
        { id: "children", q: "Do you teach about children?", a: "Yes: the parent interview, ADHD and parent training, autism from early signs to referral, learning disability and school support.", say: "child kids developmental adhd autism school", go: { href: "/syllabus#module-14", label: "See the module" } },
        { id: "forensic", q: "Do you teach forensic psychology?", a: "Yes: fitness to stand trial, risk of violence, forensic reports, and the law on admission.", say: "criminal crime court law legal", go: { href: "/syllabus#module-18", label: "See the module" } },
        { id: "hypnotherapy", q: "Do you teach hypnotherapy?", a: "Yes: induction, trance states, where it helps, and where it does not.", say: "hypnosis", go: { href: "/syllabus#subjects", label: "See the subjects" } },
        { id: "order", q: "In which order do I learn?", a: "Modules go in order. How far you get depends on your hours.", say: "weeks plan schedule sequence", go: GO.syllabus },
        { id: "assessed", q: "How do you know that I am getting better?", a: "Assignments every week with written feedback, and timed write-ups that come back with the teacher's reasoning beside yours.", say: "assessment marks progress homework evaluation grading", go: GO.certificate },
        { id: "own-practice", q: "Do I learn how to start my own practice?", a: "Yes: fees, records, referral networks, honest promotion, and how not to burn out. This course does not license you to practise.", say: "private clinic business career" , go: { href: "/syllabus#subjects", label: "See the subjects" } },
        { id: "runs", q: "Who runs VIBHA?", a: "Dr. Sarthak Dave and Dr. Vishwa V. Dave founded it. Kavya Bothra is the Chief Operating Officer and answers your questions.", say: "owner founder ceo management", go: GO.doctors },
      ],
    },
    {
      id: "time", title: "Time and leave", art: "calendar", items: [
        { id: "when-sessions", q: "When are the patient sessions?", a: v.when, say: "timing timings schedule time batch morning evening kab" },
        { id: "when-discussions", q: "When are the live discussions?", a: "On Saturday and Sunday, from 8 am onwards.", say: "timing weekend sunday saturday class lecture live" },
        { id: "how-long", q: "How long does it take?", a: "180 hours take about 3 months. It depends on your hours.", say: "duration length month finish complete kitne din" },
        { id: "with-college", q: "Can I do it beside my college?", a: "Yes. Patient sessions are in the morning or in the evening, you choose your days, and discussions are at the weekend.", say: "study job together manage balance work" },
        { id: "room", q: "I am not from Ahmedabad. Do you help with a room?", a: "We give you addresses and tips.", say: "hostel pg stay accommodation rent flat outstation living" },
        { id: "exams", q: "What if I have exams?", a: "Tell Kavya your exam dates before you pay.", say: "semester exam break clash" },
        { id: "leave", q: "Can I take leave?", a: "Yes. Up to 2 leaves a month from patient sessions. Ask on WhatsApp.", say: "holiday absent miss off chutti" },
        { id: "ill", q: "What if I am ill?", a: "Take medical leave: write an email, with a recent medical certificate.", say: "sick medical fever hospital" },
        { id: "long-break", q: "What if I must stop for a longer time?", a: "Write to us early, with papers that explain it. We may give you more time or a place in a later batch. It is not a right, and fees are not refunded.", say: "pause break emergency defer continue later" },
        { id: "half", q: "How much must I attend?", a: "At least half of the live sessions, live. Watch the recordings of all the others.", say: "attendance minimum percent 50 compulsory mandatory" },
        { id: "late", q: "What if I hand in work late?", a: "It may be refused or marked down. If illness stops you taking a test, ask for a new date within seven days.", say: "deadline submission assignment extension" },
      ],
    },
    {
      id: "safety", title: "Safety", art: "firstaid", items: [
        { id: "safe", q: "Is it safe?", a: `You are always in a group, and no student is ever alone with a patient. You ${CALL_KAVYA}`, say: "security girls women daughter danger", go: GO.parents },
        { id: "women", q: "Are there other women?", a: "Yes. Most of our students are women.", say: "girls female ladies ladki safe", go: GO.parents },
        { id: "call", q: "Whom can I call if something happens?", a: `Kavya from our team, day and night, for something urgent about your internship: ${v.phone.text}. This is not crisis help. In danger, call 112.`, say: "emergency help night urgent number" },
        { id: "parents", q: "What can I show my parents?", a: "Our page for parents. It says what this is, who leads it, how it is kept safe and how fees work.", say: "mother father mummy papa family permission convince", go: GO.parents },
        { id: "under-18", q: "I am under 18. What do I need?", a: "A parent or guardian must agree before you join.", say: "minor 16 17 consent guardian" },
        { id: "harassment", q: "What if somebody treats me badly?", a: "Tell Kavya, or write to admin@vibhapsychology.com. We handle it discreetly, and nobody may punish you for reporting it.", say: "harassment bullying complaint report abuse ragging misbehave", go: { href: "/policies/code-of-conduct", label: "The code of conduct" } },
        { id: "complaint", q: "How do I complain?", a: "Write to admin@vibhapsychology.com. You hear from us within 48 hours, and usually have an answer within fifteen days.", say: "grievance problem unhappy consumer", go: { href: "/policies/grievance", label: "How complaints work" } },
        { id: "data", q: "What happens with my data?", a: "We use your number only to answer you, and we keep your records private. Later, as a student, your OPD team can see your number. You can ask us to delete your account.", say: "privacy personal information cookies tracking spam", go: GO.privacy },
        { id: "drawings", q: "Are the people in the pictures real?", a: "No. The people in our drawings are invented. We never show a patient.", say: "photo picture cartoon image" },
        { id: "therapy-for-me", q: "I need help myself. Is this for me?", a: "The course is training, not treatment. To talk to someone now, call Tele-MANAS 14416, free, day and night. In danger, call 112.", say: "depressed anxious counselling therapy session patient appointment treatment helpline sad", go: GO.help },
      ],
    },
    {
      id: "app", title: "The app", art: "clipboard", items: [
        { id: "app", q: "What is in the app?", a: "Your days, your cases and papers, recordings, your tasks, and 80 invented patients to practise with.", say: "application software features platform lms", go: { href: "/#app", label: "Look into the app" } },
        { id: "phone", q: "Does it work on my phone?", a: "There is an Android app. The iPhone app is coming. You can also sign in on the website, on a phone or a laptop.", say: "ios iphone android download play store laptop computer browser install", go: GO.app },
        { id: "login", q: "How do I sign in?", a: "With the email you were invited with. The sign-in comes after you join.", say: "login password account access", go: { href: "/login", label: "Login" } },
        { id: "practise", q: "Can I practise without a patient?", a: "Yes. The app has 80 invented patients, a new one every day, and games.", say: "practice game quiz simulation case", go: { href: "/#try", label: "Try one now" } },
        { id: "try-free", q: "Can I try something free first?", a: "Yes. Three small games, one practice question, self-checks and calm exercises. No sign-up.", say: "demo trial sample free test", go: GO.games },
        { id: "self-check", q: "What are the free self-checks?", a: "Questionnaires clinicians use, for low mood, worry, attention and more. They cannot diagnose anything, and your answers stay on your phone.", say: "phq gad mood depression anxiety stress quiz personality adhd breathing meditation", go: GO.free },
        { id: "record", q: "May I record or share the videos?", a: "No. Recording, downloading or sharing them ends your place, without a refund.", say: "screenshot download piracy screen share" },
        { id: "share-login", q: "Can I share my sign-in with a friend?", a: "No. It is for one person only.", say: "password sharing account two" },
      ],
    },
    {
      id: "after", title: "After it", art: "key", items: [
        { id: "keep", q: "What do I keep afterwards?", a: "Your batch's Discord community, and invitations to later VIBHA discussions.", say: "access lifetime after completion material", go: GO.how },
        { id: "recordings", q: "How long can I watch the recordings?", a: `${RECORDINGS.charAt(0).toUpperCase()}${RECORDINGS.slice(1)}.`, say: "recording access validity video" },
        { id: "community", q: "Do I stay in touch with the others?", a: "Yes, on Discord: your batch and the team, for questions, resources and later discussions.", say: "alumni network group community friends whatsapp" },
        { id: "job", q: "Do you promise me a job?", a: "No. We promise no job, no placement and no admission. You take practice, a psychiatrist's corrections and your papers with you.", say: "placement career salary stipend employment naukri paid" },
        { id: "paid", q: "Am I paid during the internship?", a: "No. It is training, and you pay a fee for it.", say: "stipend salary earn" },
        { id: "delete", q: "Can I delete my account later?", a: "Yes. Ask in the app or by email. Certificates we issued stay on record, so that they can be checked.", say: "remove data erase", go: { href: "/delete-account", label: "Delete my account" } },
      ],
    },
  ];
}
