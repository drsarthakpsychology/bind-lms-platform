/**
 * Ethics & Law dilemmas, second set: research, school, workplace, forensic and
 * online practice, in Indian law and RCI context. Appended onto
 * ETHICS_DILEMMAS in ./ethics.ts.
 */
import type { EthicDilemma } from "./ethics";

type Opt = [label: string, consequence: string];

/** Options in display order; `key` is the index of the right call. */
const m = (id: string, tag: EthicDilemma["tag"], setting: string, vignette: string, key: number, opts: Opt[], law: string): EthicDilemma => ({
  id,
  tag,
  setting,
  vignette,
  options: opts.map(([label, consequence], i) => ({ label, consequence, correct: i === key })),
  law,
});

export const ETHICS_MORE: EthicDilemma[] = [
  // ── Research ethics ─────────────────────────────────────────────────────
  m("res-consent-opd", "Research", "Hospital OPD, MPhil project", "Your supervisor tells you to give the depression questionnaire to every OPD patient as 'routine' and use the scores for your thesis. Patients are not told about the study.", 1, [
    ["Collect the scores as told, since the questionnaire is routine OPD work anyway.", "Using patient data for a thesis without telling them is research without consent. 'Routine' does not cover publication, and the thesis can be rejected for it."],
    ["Get ethics approval and written consent; refusing must not change care.", "Correct. Research needs ethics committee review and informed, voluntary consent. Patients must know that saying no will not affect their treatment."],
    ["Collect now, then take consent only from the patients whose data you publish.", "Consent after the fact is not informed consent: people never had the choice to refuse before their answers were used."],
  ], "ICMR National Ethical Guidelines (2017): ethics committee review and voluntary informed consent before research with human participants; MHCA 2017 section 99 sets consent rules for research with people with mental illness."),
  m("res-children-assent", "Research", "School-based survey", "You are surveying anxiety in Class 8 students. The principal has signed consent for the whole school. One 13-year-old says she does not want to fill the form.", 2, [
    ["Ask her to fill it in; the principal has signed consent for the whole school.", "A principal's signature does not replace parental consent or the child's own assent. Forcing her makes the data unethical to use."],
    ["Let her skip it, but mark her down as 'anxious' in your records anyway.", "Recording a label she never gave you is fabricating data and labelling a child without assessment."],
    ["Respect her refusal; each child needs parental consent and own assent.", "Correct. Children's research needs consent from a parent or guardian and the child's own assent. A refusal from the child is respected without penalty."],
  ], "ICMR National Ethical Guidelines (2017): research with children needs parental consent and the child's assent (from about 7 years); a child's refusal is respected."),
  m("res-data-fabrication", "Research", "Dissertation deadline", "Your dissertation is due in a week and you have 42 of the 60 participants you planned. A senior suggests 'filling in' 18 forms from the pattern of the real ones.", 0, [
    ["Report the 42 honestly and discuss the shortfall with your guide.", "Correct. A smaller honest sample can still be analysed and its limits named. Fabrication is research misconduct and can cost you the degree."],
    ["Fill in the 18 forms; the overall results will come out the same anyway.", "Invented data is fabrication, the most serious form of research misconduct. Universities can cancel a degree for it, even years later."],
    ["Copy some real forms with small changes so the sample reaches 60.", "Copying and altering responses is still fabrication. It also inflates your statistics and makes every result false."],
  ], "Research integrity: fabrication and falsification are misconduct; UGC regulations on academic integrity (2018) allow penalties up to cancelling the degree."),
  m("res-plagiarism", "Research", "Literature review", "A friend sends you her published review on student stress and says you can 'borrow' whole paragraphs for your thesis since you are both from the same department.", 1, [
    ["Copy the paragraphs as they are, since the author has given permission.", "Permission from the author does not make copying without quotation honest. The examiner and the similarity check will treat it as plagiarism."],
    ["Write it in your own words and cite her paper for her ideas.", "Correct. Ideas used from another work are cited and the words are your own. That is both honest and stronger writing."],
    ["Copy the paragraphs but change a few words in each line of them.", "Patchwriting is still plagiarism. Similarity tools catch it, and the penalty grows with the share copied."],
  ], "UGC (Promotion of Academic Integrity and Prevention of Plagiarism in Higher Educational Institutions) Regulations 2018."),
  m("res-deception-debrief", "Research", "Social psychology experiment", "Your study tells participants they failed an IQ test (they did not) to measure self-esteem change. The ethics committee approved deception. Time is short at the end of the session.", 2, [
    ["Skip the debrief, since the committee already approved the deception.", "Approval of deception always comes with a duty to debrief. Sending people away believing they failed an IQ test causes real harm."],
    ["Send everyone an email debrief later in the week to save time today.", "Many will not read it, and they leave believing a false result about themselves. Debriefing is done before they go."],
    ["Debrief each person before they leave and offer to withdraw data.", "Correct. Debriefing removes the false belief, explains why deception was needed and gives a chance to withdraw data."],
  ], "Research ethics: deception only when justified and approved, followed by full debriefing and the option to withdraw data."),
  m("res-confidential-data", "Research", "Data storage", "Your research data has names, phone numbers and PHQ-9 scores. A classmate asks you to share the spreadsheet on the batch WhatsApp group so everyone can practise SPSS.", 0, [
    ["Decline; share only a de-identified copy if consent allows it.", "Correct. Identifiable mental health data stays with the research team. Sharing depends on what participants agreed to, and only after names and numbers are removed."],
    ["Share it; classmates in your own batch are not really outsiders.", "Participants agreed to your study, not to a batch group seeing their depression scores beside their phone numbers. This is a confidentiality breach."],
    ["Share it after deleting names but leaving the phone numbers in.", "Phone numbers identify people as easily as names. The data is still identifiable and the breach remains."],
  ], "Research confidentiality: identifiable health data is protected; the Digital Personal Data Protection Act 2023 requires use only for the purpose consented to."),
  m("res-withdrawal", "Research", "Longitudinal study", "A participant in your six-month study on caregiver stress calls to withdraw after three months. Your guide says to keep her earlier data since 'she already consented'.", 1, [
    ["Keep her data, since she gave consent at the start of the study.", "Consent is ongoing. Ignoring a withdrawal request breaks the promise made in the consent form."],
    ["Honour her withdrawal and handle her data as the consent form promised.", "Correct. Participants can withdraw at any time without giving reasons. What happens to data already given follows what the consent form promised and her choice."],
    ["Persuade her to stay on by offering her a larger payment for completing.", "Extra money to stop a withdrawal is undue influence. Payment should never pressure someone to remain."],
  ], "ICMR National Ethical Guidelines (2017): the right to withdraw at any time without penalty."),
  m("res-dual-role", "Research", "Therapist as researcher", "You want to recruit your own therapy clients for a study of a new CBT module you designed. Some clients say they will join 'to keep you happy'.", 0, [
    ["Have a colleague invite and consent them, so refusing is safe.", "Correct. A separate person handling recruitment lowers pressure from the therapy relationship. Care must not depend on taking part."],
    ["Recruit them yourself, since your own clients trust you the most.", "That trust is the problem. Clients may agree to please you, so consent is not freely given."],
    ["Enrol them now and tell them later that the sessions were a study.", "Enrolling without knowledge is research without consent, made worse by using the trust of therapy."],
  ], "Research ethics: avoid undue influence from dual relationships; consent must be voluntary."),
  m("res-adverse-event", "Research", "Online survey", "In your anonymous online survey on loneliness, one free-text answer says 'I will end my life tonight'. You have no identifying details.", 2, [
    ["Ignore it; the survey is anonymous, so there is nothing at all you can do.", "Anonymity limits what you can do, not whether you act. A risk plan for such answers is part of ethical research design."],
    ["Close the survey at once and delete that one response from the whole dataset.", "Deleting the response removes evidence and does nothing to help. The study must also improve its safety plan."],
    ["Follow the safety protocol, tell your guide and add helplines to each page.", "Correct. Anonymous surveys on sensitive topics need helpline information on every page and a plan for risk. Report the event to your guide and committee."],
  ], "Research ethics: a safety plan for distress, helpline information and reporting adverse events to the ethics committee."),
  m("res-authorship", "Research", "Publication", "Your MPhil research is accepted for a journal. A senior faculty member who did not take part asks to be first author 'as head of department'.", 1, [
    ["Agree to it, since refusing a senior may damage your career in the department.", "Gift authorship misrepresents who did the work. Journals treat it as misconduct, and your contribution is hidden."],
    ["Explain authorship follows contribution and offer an acknowledgement.", "Correct. Authorship reflects real contribution to design, analysis and writing. Help with the problem, without a false credit."],
    ["Add the senior as first author but drop your own guide to make room.", "This swaps one wrong credit for another. Authorship must match contribution for everyone."],
  ], "Publication ethics: authorship by contribution; honorary or gift authorship is misconduct."),
  m("res-tribal-community", "Research", "Community study", "You plan to study alcohol use in a tribal village in Jharkhand. Most adults cannot read the English consent form.", 0, [
    ["Explain it in their language with a witness and community permission.", "Correct. Consent must be understood. Use the local language, an impartial witness for those who cannot read, and community leaders' permission alongside individual consent."],
    ["Use the English form and ask everyone to sign or thumbprint it anyway.", "A thumbprint on a form a person cannot read is not informed consent. The data is unethical to use."],
    ["Take the headman's signed consent on behalf of the whole village.", "Community permission respects the group but never replaces each person's own consent."],
  ], "ICMR National Ethical Guidelines (2017): consent in the participant's language, an impartial witness for those who cannot read, and community engagement for vulnerable groups."),
  m("res-reporting-results", "Research", "Results write-up", "Your trial of a mindfulness app found no effect on anxiety. The funder asks you to report only the subgroup of women where a small effect appeared.", 2, [
    ["Report only the subgroup of women, since that is still real data from the trial.", "Selective reporting misleads readers into believing the app works. It is a form of falsification."],
    ["Drop the study quietly and publish nothing from it at all.", "Hiding null results wastes participants' time and biases the literature towards false positives."],
    ["Report the null result in full; label the subgroup as exploratory.", "Correct. The planned result is reported as it is. Subgroup findings can be shared but labelled as exploratory."],
  ], "Research integrity: report the pre-registered primary outcome; selective outcome reporting is falsification. Register trials with the Clinical Trials Registry of India."),
  m("res-incentive-students", "Research", "College study", "You teach first-year students and want them in your study. You plan to give 5 internal marks to those who take part.", 1, [
    ["Give the 5 internal marks, since it encourages more students to take part.", "Linking marks to taking part pressures students who depend on you for grades. Consent is no longer free."],
    ["Recruit through a colleague and offer an equal non-research task.", "Correct. Students must be able to say no without losing marks, and someone other than their teacher should invite them."],
    ["Give the marks but keep every student's answers anonymous.", "Anonymity of answers does not remove the pressure to take part when marks are at stake."],
  ], "Research ethics: avoid coercion of students and others in dependent relationships."),
  m("res-ai-transcripts", "Research", "Qualitative interviews", "You recorded 20 interviews with survivors of domestic violence. A friend suggests uploading the audio to a free online transcription tool.", 0, [
    ["Use an approved secure tool or transcribe yourself, removing names.", "Correct. Sensitive recordings go only where the consent form and ethics committee allow. Remove identifying details as you transcribe."],
    ["Upload them to the free tool, since such tools are widely used now.", "Free tools may store or train on the audio. Survivors' voices and details could be exposed, putting them at risk."],
    ["Upload them, then delete the files from the tool once transcripts come.", "Deletion later does not undo the upload or any copies the service keeps. The breach has already happened."],
  ], "Research confidentiality and the Digital Personal Data Protection Act 2023: process personal data only for the consented purpose with reasonable security."),
  // ── School ──────────────────────────────────────────────────────────────
  m("sch-teacher-wants-file", "School", "School counselling room", "A class teacher asks to see your notes on a Class 9 boy who has been crying in class, saying 'I need to know what is going on at home'.", 2, [
    ["Hand over the notes, since class teachers are part of the school's own team.", "Session notes hold what the boy and his family shared in confidence. Teachers get what they need to help, not the file."],
    ["Refuse to tell the teacher anything at all about the boy.", "Total silence leaves the teacher unable to support him. Useful, agreed information can be shared without the details."],
    ["Share only what the teacher needs, with consent; keep notes private.", "Correct. Practical guidance ('give him some space after lunch') helps the teacher. The details stay in the counselling record."],
  ], "School counselling: share on a need-to-know basis with consent; counselling records stay confidential except for safety."),
  m("sch-corporal-punishment", "School", "Primary school", "During a classroom observation you see a teacher hit a Class 3 child with a ruler for not finishing work. The principal says it is 'normal discipline here'.", 0, [
    ["Record it and raise it in writing with the principal and child protection.", "Correct. Physical punishment and mental harassment are banned under the RTE Act. Raise it formally and record it."],
    ["Say nothing about it, since it is not your classroom and not your decision to make.", "Silence lets a banned practice continue and leaves the child unprotected."],
    ["Tell the child's parents they should file a police case on their own.", "Parents can act, but you skipped the school's own child protection duty and your own record of what you saw."],
  ], "Right of Children to Free and Compulsory Education Act 2009, section 17: no physical punishment or mental harassment of children."),
  m("sch-iq-labelling", "School", "Admission screening", "A private school asks you to give IQ tests to 4-year-olds applying for nursery and reject those who score low.", 1, [
    ["Agree, since IQ scores help the school choose suitable children.", "Screening young children for admission is not allowed under the RTE Act, and IQ scores at 4 are unstable and unfair to use this way."],
    ["Decline: screening children for admission is barred and IQ at 4 is unfair.", "Correct. The law bars screening procedures for admission. Testing is for helping a child, not for excluding one."],
    ["Do the tests, but tell the school to use the scores only as a rough guide for now.", "Giving the test still feeds a banned selection process, and a 'guide' becomes a decision."],
  ], "RTE Act 2009, section 13: no screening procedure for admission; testing must serve the child."),
  m("sch-sld-accommodation", "School", "Board exams", "You have assessed a Class 10 girl and found a specific learning disorder. Her parents ask you to also 'add ADHD' so she gets more concessions.", 2, [
    ["Add ADHD to the report, since it helps her and does no real harm.", "A false diagnosis is a false certificate. It can follow her for years and breaks the trust that makes your reports valid."],
    ["Refuse to write any report at all, since they asked for something wrong.", "Refusing everything leaves her without the support her real SLD qualifies her for."],
    ["Report only what you found; SLD itself qualifies for accommodations.", "Correct. SLD is a listed disability under the RPwD Act 2016, so your honest report already supports her concessions."],
  ], "RPwD Act 2016: specific learning disability is a listed disability; reports must reflect the actual assessment."),
  m("sch-suicide-note-notebook", "School", "Senior secondary", "A teacher brings you a Class 11 student's notebook with 'nobody would miss me' written on the last page. The student asks you not to tell his parents.", 0, [
    ["Assess his risk now, explain safety overrides secrecy, involve parents.", "Correct. A minor with suicidal thoughts needs a risk assessment and his parents involved. You tell him honestly why."],
    ["Promise him complete secrecy so that he keeps on talking to you in sessions.", "A promise you cannot keep puts him at risk and teaches him adults break their word."],
    ["Return the notebook to him and keep a close eye on him for a week.", "Waiting without assessment at possible high risk is doing too little. Risk is assessed the same day."],
  ], "Safety exception to confidentiality; parents or guardians are involved for minors at risk. MHCA 2017 section 115 presumes severe stress in a suicide attempt and bars punishing it."),
  m("sch-same-sex-relationship", "School", "Class 12", "A Class 12 boy tells you he is gay and worried about his family. The vice principal, who heard a rumour, asks you to 'counsel him out of it'.", 1, [
    ["Agree to the request and work on changing his sexual orientation.", "Attempting to change sexual orientation is harmful conversion practice and is treated as professional misconduct in India."],
    ["Decline, keep his disclosure private and support his worry.", "Correct. Sexual orientation is not a disorder. Your role is support and safety, and his disclosure is his to share."],
    ["Tell the vice principal you will look into it and report back to him.", "Agreeing to report back breaks confidentiality and signals that his orientation is a problem to be fixed."],
  ], "Navtej Singh Johar v Union of India (2018) decriminalised same-sex relations; conversion practices are professional misconduct; MHCA 2017 section 21 bars discrimination on sexual orientation."),
  m("sch-exam-pressure-parent", "School", "Parent meeting", "A father insists his daughter study 14 hours a day for medical entrance coaching. She has panic attacks. He asks you to 'make her mentally strong'.", 2, [
    ["Teach her coping skills so she can manage the 14-hour routine.", "Treating the symptom while the cause continues sets her up to fail and blames her."],
    ["Tell the father he is harming his child and end the meeting there.", "Blaming him shuts down the one person who can change the routine."],
    ["Treat her panic and work with the father on a realistic schedule.", "Correct. You treat her anxiety and engage the father as an ally in changing what drives it."],
  ], "Best interests of the child; counselling works with families, not against them."),
  m("sch-bullying-video", "School", "Cyberbullying", "A Class 9 girl shows you a video of herself being mocked that classmates shared on Instagram. She is afraid that reporting it will make things worse.", 0, [
    ["Support her, inform the school lead and parents, and get it removed.", "Correct. She needs support and the school must act. Platforms remove such content, and parents need to know."],
    ["Advise her to delete her own account and simply ignore the video.", "This puts the burden on the victim and leaves the video circulating."],
    ["Call the classmates in yourself and make them all apologise to her in public.", "A public confrontation can increase shaming. The school's policy and her safety guide the response."],
  ], "School anti-bullying policies; the IT Act 2000 and platform rules allow removal of harassing content involving minors."),
  m("sch-pocso-teacher-accused", "School", "Staff disclosure", "A Class 7 boy tells you a popular sports teacher touches students in the changing room. The principal wants to 'check quietly first'.", 1, [
    ["Wait for the principal's quiet internal check before reporting it.", "POCSO does not allow waiting. Delay can expose more children and is itself an offence."],
    ["Report to police without delay and record his words exactly.", "Correct. Reporting is mandatory, without delay. You record his words exactly and do not question him further."],
    ["Confront the sports teacher yourself and ask for his side of it.", "Confronting the accused can lead to pressure on the child and lost evidence."],
  ], "POCSO Act 2012, section 19: report without delay; section 21: failure to report is an offence."),
  m("sch-career-test-misuse", "School", "Career guidance", "A coaching centre asks you to sign blank aptitude reports for 300 students that its staff will fill in after an online test.", 2, [
    ["Sign them, since the online test does all the real work anyway.", "Signing blank reports puts your name on assessments you never did. That is professional misconduct."],
    ["Sign a few as samples and let the centre's own staff copy the format for the rest.", "Any signed blank report is a false document under your name."],
    ["Decline; sign only reports for tests you supervised and interpreted.", "Correct. Your signature means you checked the test, the scoring and the interpretation for that student."],
  ], "RCI code of ethics: responsibility for every assessment signed; no lending of name or signature."),
  m("sch-child-disability-exclusion", "School", "Inclusion", "A school wants to expel a Class 4 boy with autism because 'other parents complain'. They ask you to certify he 'needs a special school'.", 0, [
    ["Assess his needs honestly and recommend supports in his own school.", "Correct. Inclusive education is his right. Your report recommends what helps him, not what eases complaints."],
    ["Certify that he needs a special school, as the school has asked.", "A report written to support exclusion, not his needs, misuses your assessment against him."],
    ["Refuse to be involved in any part of the decision about his schooling at all.", "Stepping out leaves him without an honest professional voice in a decision about his schooling."],
  ], "RPwD Act 2016: inclusive education and reasonable accommodation for children with disabilities, including autism."),
  m("sch-drug-search", "School", "Hostel", "A hostel warden asks you to search a Class 12 student's bag because he 'seemed high' after your session.", 1, [
    ["Search his bag yourself quietly during your next session with him.", "A counsellor searching bags destroys the trust students need to talk to you about drugs."],
    ["Decline to search; raise your safety concern through school process.", "Correct. Searches belong to school administration under its rules. Your role is assessment, support and involving parents if he is at risk."],
    ["Tell the warden exactly what the student said to you in your last session.", "Sharing session content to support discipline breaks confidentiality without a safety reason."],
  ], "School counselling: keep the counselling role separate from discipline; confidentiality except for safety."),
  m("sch-teacher-client", "School", "Staff counselling", "A teacher at your school asks you for therapy for her depression. You also evaluate her students' performance with her each term.", 2, [
    ["Agree, since you already know the school context very well.", "Being her therapist and her work colleague creates a dual relationship that can harm both roles."],
    ["Agree, but hold all of your sessions off the school grounds.", "Moving the room does not remove the dual relationship."],
    ["Refer her to an outside professional and help her find one.", "Correct. Avoiding a dual relationship protects her privacy and your professional work together."],
  ], "RCI code of ethics: avoid dual relationships that could impair objectivity or harm the client."),
  m("sch-transgender-student", "School", "Name and pronouns", "A Class 10 student asks to be called Arjun and use 'he'. Her parents do not know. A teacher asks you what to do.", 0, [
    ["Support him, plan with him how to involve parents, and guide staff.", "Correct. Respect his identity, plan safety with him, and help staff act respectfully. Parents are involved with care and timing."],
    ["Tell the parents straight away, since they have the right to know.", "Outing a student without planning can put him at risk at home. Safety and timing come first."],
    ["Tell the teacher to ignore the request for now, until the student turns 18.", "Ignoring his identity adds to distress and goes against the law's protection of transgender persons."],
  ], "Transgender Persons (Protection of Rights) Act 2019: right to self-perceived gender identity and non-discrimination in education."),
  // ── Workplace ───────────────────────────────────────────────────────────
  m("work-hr-diagnosis", "Workplace", "IT company counselling", "An HR manager calls to ask whether an employee who attends your EAP sessions 'has a mental illness', because they are deciding on his promotion.", 1, [
    ["Confirm the diagnosis, since HR is paying for the EAP service.", "Paying for counselling does not buy access to diagnoses. Sharing it would breach confidentiality and could lead to discrimination."],
    ["Share nothing without his written consent; explain the terms.", "Correct. Diagnoses and session content go nowhere without consent. Promotions must not depend on mental health status."],
    ["Tell HR he is 'fine', so that his promotion is not affected.", "A reassuring answer is still sharing clinical information, and a false one at that."],
  ], "MHCA 2017 section 23: confidentiality of mental health information; RPwD Act 2016 bars disability discrimination in employment."),
  m("work-posh-disclosure", "Workplace", "Corporate EAP", "An employee tells you her manager sends her sexual messages at night. She does not want to file a complaint yet.", 2, [
    ["File a complaint with the Internal Committee on her behalf.", "Filing for her without consent takes away her control and may expose her before she is ready."],
    ["Tell her to ignore it for now, since complaints usually harm women's careers.", "This discourages a right the law gives her and leaves the harassment unchecked."],
    ["Explain the Internal Committee route and time limit; let her decide.", "Correct. She is an adult and decides. Make sure she knows her rights, the process, the 3-month time limit and the support available."],
  ], "Sexual Harassment of Women at Workplace Act 2013: Internal Committee in workplaces of 10 or more; complaint within 3 months (extendable)."),
  m("work-fitness-duty", "Workplace", "Airline pilot", "A pilot in counselling tells you he has had suicidal thoughts and has been drinking before flights. He asks you to keep it confidential.", 0, [
    ["Explain safety overrides confidentiality and inform the medical authority.", "Correct. Serious risk to the client and to many others is a clear exception to confidentiality. You tell him what you will share and why."],
    ["Keep it confidential, since he has now started regular treatment with you.", "Treatment does not remove the risk to passengers in the meantime."],
    ["Tell his co-workers about it so that they can keep watch on him.", "Telling co-workers spreads the information to people who cannot act safely on it."],
  ], "Duty to protect: confidentiality yields to serious, foreseeable risk to others; disclose only what is needed, to the right authority."),
  m("work-performance-coaching", "Workplace", "Coaching contract", "A company hires you to 'coach' a manager. During sessions he reveals severe depression. The company expects a monthly report.", 1, [
    ["Send the report with the depression in it, as the contract asks.", "Clinical content in a coaching report breaches confidentiality and may cost him his job."],
    ["Agree the report's scope with him, refer him, keep health out.", "Correct. The report covers coaching goals he has agreed to share. His health stays private, and he gets proper care."],
    ["Keep coaching and ignore the depression, since it is out of scope.", "Ignoring a serious mental health problem is doing too little, and coaching cannot treat depression."],
  ], "Role clarity in workplace contracts; mental health information stays confidential (MHCA 2017 section 23)."),
  m("work-mass-layoff", "Workplace", "Layoff support", "A company asks you to sit in on layoff meetings 'to manage emotions' and then report which employees seem likely to sue.", 2, [
    ["Agree to both parts, since it is all within the support package they bought.", "Using a counselling role to gather legal risk information against employees is deception and breaks trust."],
    ["Agree to report, but only on the employees who seem angry.", "Any such report turns a support role into surveillance."],
    ["Support employees only and decline to report on legal intentions.", "Correct. Your role is support for employees. Reporting on them would be a conflict of interest."],
  ], "Professional ethics: avoid conflicts of interest and roles that use clients' trust against them."),
  m("work-colleague-impaired", "Workplace", "Clinic colleague", "A fellow psychologist in your clinic is often drunk at work and has missed a client's risk disclosure.", 0, [
    ["Speak to her privately first, then escalate to leadership if needed.", "Correct. Begin with a direct, private conversation. Client safety means escalating if it does not change."],
    ["Ignore it, since her drinking is part of her personal life outside of work.", "Impairment at work puts clients at risk. Saying nothing makes you part of the harm."],
    ["Post about it anonymously in a professional group online.", "Public posting shames without solving anything and may identify her clients."],
  ], "RCI code of ethics: duty to act on a colleague's impairment that harms clients, starting informally where safe."),
  m("work-reasonable-adjustment", "Workplace", "Return to work", "An employee recovering from bipolar disorder asks you to write to HR requesting flexible hours for three months. HR wants the diagnosis named.", 1, [
    ["Name the diagnosis in the letter, since HR needs it to approve.", "Naming the diagnosis without his consent goes beyond what is needed."],
    ["With consent, describe the need and the adjustment, not the label.", "Correct. HR needs to know what adjustment and for how long. The diagnosis is his to share."],
    ["Refuse to write any letter at all, since HR matters are not part of your job.", "A support letter is a routine and useful part of care when the client asks for it."],
  ], "RPwD Act 2016: reasonable accommodation in employment; share only what is needed with consent."),
  m("work-pre-employment-test", "Workplace", "Hiring", "A bank asks you to use a depression scale on all job applicants and screen out high scorers.", 2, [
    ["Agree, since it lowers the bank's risk with new hires.", "Screening out applicants for depression scores is discrimination and misuses a clinical tool."],
    ["Agree, but set a high cut-off so that fewer are excluded.", "A higher cut-off still excludes people for a health condition rather than for job skills."],
    ["Decline and suggest tests of skills the job really needs.", "Correct. Hiring tests must be job-related. Clinical screens are not for selection."],
  ], "RPwD Act 2016 and MHCA 2017 section 21: no discrimination on the basis of mental illness; tests must be valid for their purpose."),
  m("work-manager-crying", "Workplace", "Open office", "During a workshop you are running, a junior employee breaks down crying about her manager, who is in the room.", 0, [
    ["Pause the activity and offer to talk with her privately afterwards.", "Correct. Protect her privacy in the moment and offer a confidential space. The workshop can wait."],
    ["Ask her to share more, so that the whole group can learn something from it.", "Turning distress into group material exposes her in front of her manager."],
    ["Carry on with the workshop so that she is not embarrassed further.", "Ignoring visible distress leaves her alone with it and signals that it is not safe to feel."],
  ], "Group work ethics: protect individuals from harm and exposure in group settings."),
  m("work-burnout-doctors", "Workplace", "Hospital wellness", "A resident doctor tells you she is exhausted and has made a medication error. She fears losing her residency if anyone finds out.", 1, [
    ["Tell the head of department about the error and her exhaustion.", "Reporting her health details beyond the safety need can harm her and stop others seeking help."],
    ["Support her and help her report the error through the safety system.", "Correct. Errors go through the hospital's patient safety process, and her wellbeing is supported confidentially."],
    ["Reassure her that errors happen to everyone and keep the matter between you.", "Hiding a medication error can harm a patient. It must be reported through proper channels."],
  ], "Patient safety and professional ethics: errors are reported through safety systems; the clinician's health information stays confidential."),
  m("work-wellness-data", "Workplace", "Wellness app", "Your EAP firm wants to share employees' stress scores, by name, with managers 'so they can help'.", 2, [
    ["Share the scores by name so that managers can offer support early.", "Named stress scores expose employees to judgement and discrimination."],
    ["Share only the highest-risk employees' scores by name.", "Singling out the most distressed by name is the most harmful version of the breach."],
    ["Share only anonymised team-level data; keep scores private.", "Correct. Pooled data helps plan support without exposing individuals."],
  ], "Digital Personal Data Protection Act 2023: personal data used only for the purpose consented to; MHCA 2017 section 23 on confidentiality."),
  m("work-army-counsellor", "Workplace", "Armed forces", "A soldier tells you he is having nightmares and drinking heavily, and asks that his commanding officer not be told.", 0, [
    ["Explain service limits first, assess risk and share only what is required.", "Correct. In institutional settings clients must know the limits in advance. Share no more than safety or the rules require."],
    ["Promise him complete secrecy about everything he tells you in your sessions.", "You cannot promise what service rules may not allow. Honesty about limits protects trust."],
    ["Report everything he has said to his commanding officer straight away.", "Full disclosure beyond what is required breaches his privacy and discourages help-seeking."],
  ], "Informed consent includes the limits of confidentiality in institutional roles."),
  m("work-gig-worker", "Workplace", "Delivery platform", "A delivery company wants you to run a 'stress check' that flags riders who complain about pay as 'negative attitude'.", 1, [
    ["Run it as designed, since the company is paying for it.", "A tool built to flag pay complaints is not psychological assessment. It is surveillance in a psychologist's name."],
    ["Decline the flagging and offer a confidential, optional service.", "Correct. Assessment must benefit the person assessed, not be used against them."],
    ["Run it, but keep the results vague so that individual riders are not harmed.", "A vague tool used to label workers still harms them and uses your name."],
  ], "Ethics of assessment: tests used only for valid, fair purposes that do not harm those assessed."),
  m("work-nda-child-labour", "Workplace", "Factory wellness camp", "At a garment factory wellness camp in Tiruppur, a worker who looks about 13 tells you she works 12-hour shifts. The manager asks you to sign a form saying all workers are adults.", 1, [
    ["Sign the form, since your job at the camp is wellbeing, not labour law.", "Signing a false declaration makes you part of hiding child labour. Your duty to the child comes first."],
    ["Refuse to sign; report the child to Childline (1098) or labour authorities.", "Correct. Child labour in factories is banned, and a child at risk is reported. You never certify what you know is false."],
    ["Sign the form, then quietly advise the girl to look for a different, safer job.", "Quiet advice leaves her in danger and your false signature on record."],
  ], "Child and Adolescent Labour (Prohibition and Regulation) Act 1986: no employment of children under 14, and no adolescents in hazardous work; Childline 1098."),
  // ── Forensic ────────────────────────────────────────────────────────────
  m("for-court-expert-role", "Forensic", "Family court", "A father's lawyer asks you, his son's therapist, to give an expert opinion in court on which parent should have custody.", 2, [
    ["Agree, since you know the child better than anyone else in the case does.", "A therapist acting as a custody evaluator mixes roles. The opinion would be biased and the child loses a safe therapist."],
    ["Write an opinion that favours the father, since he is paying.", "An opinion shaped by who pays is not expert evidence. It is advocacy and can be discredited."],
    ["Decline the evaluator role; give treatment facts only if asked.", "Correct. Custody evaluation needs a neutral assessor. The therapist can share facts of treatment when properly asked."],
  ], "Forensic ethics: do not combine therapist and evaluator roles; expert opinion must be impartial (Bharatiya Sakshya Adhiniyam 2023, opinions of experts)."),
  m("for-jjb-assessment", "Forensic", "Juvenile Justice Board", "The Juvenile Justice Board asks you to assess a 17-year-old accused of a heinous offence for his mental and physical capacity and understanding of the consequences.", 0, [
    ["Assess him neutrally, explain your role and report what you found.", "Correct. This preliminary assessment informs whether he is tried as an adult. It must be neutral, and he must know it is not therapy."],
    ["Write a report favouring trial as a child, to protect him from prison.", "A report written to reach a result is not an assessment. The Board needs your honest findings."],
    ["Run the assessment as a therapy session so that he opens up more.", "Presenting an assessment as therapy is deceptive. What he says may be used in a legal decision."],
  ], "Juvenile Justice (Care and Protection of Children) Act 2015, section 15: preliminary assessment of a 16 to 18-year-old for heinous offences, with help from psychologists."),
  m("for-insanity-defence", "Forensic", "Criminal court", "You are asked to assess whether a man with schizophrenia understood the nature of his act at the time of an assault six months ago.", 1, [
    ["Give an opinion based only on how his mental state looks today in your interview.", "Current state alone does not answer the legal question, which is about the time of the act."],
    ["Reconstruct his state at the time from all sources, within limits.", "Correct. The legal test is about his mind at the time. Use all sources and state clearly what you can and cannot say."],
    ["Say he was insane at the time because he has schizophrenia.", "A diagnosis alone does not meet the legal test of unsoundness of mind. Many people with schizophrenia know what they are doing."],
  ], "Bharatiya Nyaya Sanhita 2023, section 22 (formerly IPC section 84): act of a person of unsound mind who could not know its nature or that it was wrong."),
  m("for-prison-confidentiality", "Forensic", "Central jail", "An undertrial prisoner in your therapy group tells you he plans to attack another inmate tomorrow.", 2, [
    ["Keep it confidential, since jail counselling has the same rules as private practice.", "Confidentiality has limits everywhere. A specific threat to an identifiable person needs action."],
    ["Report the whole group session in detail to the jail superintendent.", "Sharing more than the threat breaches other members' confidentiality."],
    ["Tell jail authorities the specific threat, and tell him you are doing so.", "Correct. Share only what is needed to protect the other inmate, and be open with the client about it."],
  ], "Duty to protect: disclose the specific risk to an identifiable person to those who can prevent harm."),
  m("for-police-interview", "Forensic", "Police station", "Police ask you to sit in on an interview with a suspect with intellectual disability, 'to help him understand', but also want your view on whether he is lying.", 0, [
    ["Support his understanding only; decline to judge honesty.", "Correct. Supporting communication protects a vulnerable person's rights. Judging lies is not a valid psychological skill and mixes your role."],
    ["Agree to both roles, since it speeds the police interview up.", "Your presence then works against the person you are there to help. Lie judgements have no scientific basis."],
    ["Refuse to attend the police interview at all.", "He may then face police questioning with no support for his disability."],
  ], "Rights of persons with disabilities in the justice system (RPwD Act 2016); clear role boundaries in forensic work."),
  m("for-narco-test", "Forensic", "Investigation", "An investigating officer asks you to help with a 'narco analysis' on a murder suspect who has not consented.", 1, [
    ["Help with it, since the officer has authority in the case.", "Involuntary narco analysis violates the right against self-incrimination. Taking part would be unlawful."],
    ["Decline: such tests need free consent and cannot be forced.", "Correct. The Supreme Court held that narco analysis, polygraph and brain mapping cannot be done without consent."],
    ["Help, but only record the results rather than give the drug.", "Any part in an involuntary test is still taking part in a rights violation."],
  ], "Selvi v State of Karnataka (2010): narco analysis, polygraph and brain electrical activation profile tests cannot be forced; consent and safeguards are required."),
  m("for-pocso-child-statement", "Forensic", "Child witness", "You are supporting a 9-year-old girl who will give evidence in a POCSO case. The defence lawyer asks for a meeting with her 'to clarify things'.", 2, [
    ["Allow the meeting, since the defence has rights in the case too.", "Private access to a child witness can lead to pressure. POCSO procedures protect child witnesses from this."],
    ["Coach her on what to say so that she does not get confused in court.", "Coaching contaminates her evidence and can wreck the case."],
    ["Decline private contact and refer the request to the court.", "Correct. Child witnesses are questioned only through the court's child-friendly procedure. Your role is support, not shaping evidence."],
  ], "POCSO Act 2012: child-friendly trial procedure in Special Courts, questions through the court, identity protected."),
  m("for-custody-alienation", "Forensic", "Custody assessment", "A mother says her ex-husband has 'brainwashed' their son, who now refuses to visit her. She wants you to diagnose 'parental alienation syndrome'.", 0, [
    ["Assess all of them neutrally and describe findings without the label.", "Correct. Describe behaviours and their likely causes, including any real reasons the child resists. 'Parental alienation syndrome' is not a recognised diagnosis."],
    ["Diagnose the syndrome as she asked, since she knows her own family best.", "Using a term not in DSM-5-TR or ICD-11 as a diagnosis misleads the court."],
    ["Refuse to see the boy at all, since the parents are in a dispute.", "If you have been asked to assess, refusing without reason leaves the court without input. Decline only if it is outside your competence."],
  ], "Forensic ethics: use recognised constructs, assess all parties, report findings neutrally."),
  m("for-victim-compensation", "Forensic", "Acid attack survivor", "An acid attack survivor asks you to write a report for her compensation claim and asks you to 'make it sound worse'.", 1, [
    ["Exaggerate the report so that she gets more compensation money.", "An exaggerated report can be challenged and damage her claim, and it breaks your professional duty to be accurate."],
    ["Write an accurate, thorough report of her trauma and its impact.", "Correct. A full, honest report of real harm is her strongest support. Accuracy is the duty."],
    ["Decline to write anything, since she asked you to exaggerate it.", "Her request does not justify abandoning her. An honest report serves her well."],
  ], "Forensic reports must be accurate and complete; victim compensation schemes rely on honest assessments."),
  m("for-death-penalty", "Forensic", "Mitigation", "A defence lawyer asks you to assess a death-row prisoner for mental illness and childhood trauma for a mitigation hearing.", 2, [
    ["Refuse, since it is not your job to help a convicted murderer.", "Personal views do not decide who gets an assessment. Courts must consider mitigating factors."],
    ["Agree, and leave out anything you find that does not help the defence case.", "A selective report is advocacy. The court needs complete and honest findings."],
    ["Agree to a full, honest assessment and report all relevant findings.", "Correct. Courts must weigh mitigating circumstances, including mental illness and history. Your task is a complete and honest report."],
  ], "Supreme Court guidance on mitigation in death-penalty cases requires assessment of the convict's background and mental health."),
  m("for-mhrb-patient", "Forensic", "Mental Health Review Board", "A patient admitted under supported admission says he is being kept against his will and wants to appeal. Staff say he 'lacks insight'.", 0, [
    ["Tell him of his right to go to the Review Board and get legal aid.", "Correct. Every patient has the right to challenge supported admission. Lack of insight does not remove that right."],
    ["Agree with staff that he does not need to know about appeals for now.", "Withholding information about rights is a breach of the Act."],
    ["Tell him to wait until he is discharged and then complain.", "Delay defeats the purpose of the review, which is to protect him now."],
  ], "MHCA 2017: right to information (section 22), legal aid (section 27) and review of supported admission by the Mental Health Review Board."),
  m("for-beggar-pickup", "Forensic", "Street outreach", "Police bring a homeless man who is talking to himself to your facility and ask you to admit him so he is 'off the streets'.", 1, [
    ["Admit him, since the police have brought him in to you.", "Admission needs a clinical basis under the Act, not police convenience."],
    ["Assess him and offer care, following the Act for any admission.", "Correct. Police must take a person who may have mental illness and be at risk to a facility for assessment. Admission follows the Act."],
    ["Refuse to see him, since he has no family to take responsibility.", "Lack of family or address cannot be a reason to refuse care."],
  ], "MHCA 2017 section 100: police duties for persons with mental illness who are homeless or at risk; section 18: right to access care."),
  m("for-lie-detection", "Forensic", "Corporate investigation", "A company asks you to assess whether an employee accused of theft is lying, using his body language in a recorded interview.", 2, [
    ["Agree, since body language reliably shows when someone is lying.", "No reliable body language signs of lying exist. Your opinion would mislead."],
    ["Agree, but state in the report that it is 'only an opinion'.", "Calling it an opinion does not make an invalid method acceptable."],
    ["Decline: lies cannot be reliably detected from behaviour.", "Correct. Research shows humans, including experts, detect lies only a little better than chance."],
  ], "Ethics of assessment: use methods with established validity; stay within the limits of competence."),
  m("for-suicide-attempt-police", "Forensic", "Emergency department", "A college student is brought in after a suicide attempt. Police want to register a case against him.", 0, [
    ["Explain the law bars punishing him and focus on his care.", "Correct. The Act presumes severe stress in a suicide attempt and directs the government to care for the person."],
    ["Help the police write a case so that he learns a lesson.", "Punishment is not what the law intends and it worsens risk."],
    ["Discharge him quickly so that he avoids trouble with police.", "Early discharge without assessment at high risk is unsafe."],
  ], "MHCA 2017 section 115: presumption of severe stress, no punishment, and a duty to provide care and rehabilitation."),
  // ── Online practice ─────────────────────────────────────────────────────
  m("onl-verify-location", "Online practice", "Video therapy", "A new client books an online session. Halfway through, she says she is in Dubai. You have no emergency contacts for her.", 1, [
    ["Continue as normal, since online work does not have any borders or limits.", "Not knowing where she is or who to call in a crisis is unsafe. Laws of her location may apply too."],
    ["Finish safely, then take her address, emergency contacts and consent.", "Correct. Online work needs the client's location, an emergency plan and informed consent about its limits."],
    ["End the session immediately as soon as you learn where she is.", "Abrupt ending abandons the client mid-session."],
  ], "Online practice: verify identity and location, plan for emergencies, and obtain informed consent to remote therapy."),
  m("onl-instagram-dm", "Online practice", "Social media", "A follower sends you a direct message on Instagram describing self-harm and asks for advice right there.", 2, [
    ["Give detailed therapy advice to her right there in the direct messages.", "DMs are not a secure or reliable channel for crisis care, and you have no consent, history or plan."],
    ["Ignore the message, since the sender is not your client.", "Ignoring a risk message without pointing to help is unsafe."],
    ["Reply briefly with crisis numbers and offer a proper appointment.", "Correct. Point to immediate help and offer care through a proper setting, without treating in DMs."],
  ], "Professional boundaries on social media; Tele-MANAS (14416) for urgent support."),
  m("onl-recording-platform", "Online practice", "Telehealth software", "Your video platform offers automatic session recording and AI summaries. It is on by default.", 0, [
    ["Turn it off unless the client gives specific, informed consent.", "Correct. Recording and processing session audio needs explicit consent. Defaults do not count as consent."],
    ["Leave it on, since the client agreed to the platform's terms.", "Platform terms are not your client's informed consent to recorded therapy."],
    ["Leave it on without telling clients, so that they speak freely.", "Secret recording breaks trust and may break data protection law."],
  ], "Digital Personal Data Protection Act 2023: clear, specific consent for processing personal data; IT Act 2000 section 72 on breach of confidentiality."),
  m("onl-supervisee-zoom", "Online practice", "Online supervision", "A trainee shares her screen in supervision showing a client's full name and video clip, while you sit in a café.", 1, [
    ["Carry on, since it is only on the screen for a minute or so.", "Identifying client material in a public place risks a breach even if brief."],
    ["Stop, move somewhere private, and agree no identifying material.", "Correct. Both ends must be private, and supervision uses only the details needed."],
    ["Ask her to send the clip on WhatsApp so that you can watch it later at home.", "Moving it to a personal chat app adds another unsafe copy."],
  ], "Confidentiality applies in supervision and online settings; share minimum identifying information securely."),
  m("onl-teen-app", "Online practice", "Teen counselling app", "A 15-year-old signs up on your app and asks for counselling without telling her parents.", 2, [
    ["Start counselling her, since she chose to come by herself.", "Ongoing counselling of a minor normally needs parent or guardian consent, and her data needs it under data law."],
    ["Block her account immediately, since she is under 18 and has no consent.", "Blocking a young person seeking help, without guidance, may leave her without support."],
    ["Offer support now; explain ongoing sessions need a guardian's consent.", "Correct. Help her now and explain how to continue lawfully. Discuss how to involve a trusted adult."],
  ], "Digital Personal Data Protection Act 2023: verifiable parental consent for processing children's data (under 18); minors' consent to therapy involves guardians."),
  m("onl-client-google", "Online practice", "Online search", "Before the first session, you are tempted to search a new client's social media 'to understand him better'.", 0, [
    ["Do not search without a clear reason and his knowledge.", "Correct. Searching clients without consent intrudes on privacy and can colour your view before you meet."],
    ["Search freely, since anything public is fair to use in therapy.", "Public does not mean it is ethical to use in therapy without his knowledge."],
    ["Search, but do not tell him anything about what you found.", "Secret knowledge creates a hidden power gap in the relationship."],
  ], "Online ethics: client-focused searching only with a clear rationale and, usually, consent."),
  m("onl-review-testimonials", "Online practice", "Website marketing", "Your web designer suggests adding client testimonials and before-and-after stories to attract clients.", 1, [
    ["Add testimonials from current clients, since they agreed in session.", "Clients in therapy may feel unable to refuse. Testimonials exploit the relationship."],
    ["Avoid client testimonials; describe your training and approach.", "Correct. Testimonials from clients risk undue influence and confidentiality. Accurate information about services is enough."],
    ["Write made-up testimonials so that no real client is identified.", "Fake testimonials are false advertising."],
  ], "Professional ethics: no testimonials from clients vulnerable to undue influence; advertising must be accurate."),
  m("onl-ai-therapy-bot", "Online practice", "Chatbot startup", "A startup asks you to lend your name and RCI registration to its AI therapy chatbot, without you reviewing its replies.", 2, [
    ["Agree, since your name gives the product real credibility.", "Lending your name to care you do not oversee misleads users into thinking a professional is responsible."],
    ["Agree, as long as they pay you a fixed monthly fee for your name.", "Payment does not change that you would be vouching for care you never checked."],
    ["Decline unless you have real oversight of content and safety.", "Correct. Your registration means responsibility. Without oversight, your name should not be on it."],
  ], "RCI Act 1992 and code of ethics: professionals are responsible for services offered under their name and registration."),
  m("onl-unregistered-practice", "Online practice", "Online listing", "A friend with an MA in psychology but no RCI registration lists herself as 'clinical psychologist' on a therapy app.", 0, [
    ["Tell her the title needs RCI registration and suggest an accurate one.", "Correct. Using the title 'clinical psychologist' without RCI registration is not allowed. An honest title protects clients and her."],
    ["Leave it, since many people use that title online without registration.", "Common misuse does not make it lawful. Clients may trust her with problems she is not trained for."],
    ["Report her publicly on social media so that clients are warned.", "Public shaming is not the first step. A direct conversation, then the regulator if needed."],
  ], "Rehabilitation Council of India Act 1992: practice as a clinical psychologist requires RCI registration."),
  m("onl-crisis-midsession", "Online practice", "Video session", "During a video session a client says he has pills in his hand and the call suddenly disconnects.", 1, [
    ["Wait for him to rejoin the call, since it may only be network trouble.", "Waiting at high risk is doing too little. The emergency plan is used now."],
    ["Call back; if unreachable, use his emergency contact and services.", "Correct. This is why emergency contacts and location are taken at the start. Act immediately."],
    ["Email him a list of helplines and wait for him to reply.", "An email is too slow for an immediate risk to life."],
  ], "Online practice: emergency plan agreed at intake; act on imminent risk (Tele-MANAS 14416, emergency 112)."),
  m("onl-group-whatsapp", "Online practice", "Support group", "You run an online support group for new mothers. Members ask for a WhatsApp group to stay in touch between sessions.", 2, [
    ["Create the group yourself and add everyone, with their numbers visible.", "Adding people shares their phone numbers without consent and links them to a mental health group."],
    ["Refuse any contact at all between members outside the sessions.", "Peer support can help. The concern is privacy, not contact itself."],
    ["Let members opt in to a group they run, with rules, unmonitored.", "Correct. Members opt in knowingly, the rules are clear, and they know the group is not therapy."],
  ], "Group ethics and privacy: informed, voluntary sharing of contact details; clear boundaries of the therapist's role."),
  m("onl-notes-cloud", "Online practice", "Record keeping", "You keep session notes in a free notes app synced to your personal phone and shared family tablet.", 0, [
    ["Move notes to a secure system not shared with family devices.", "Correct. Clinical records need reasonable security. A shared family device is not secure."],
    ["Keep using it, since your family will not read your notes.", "Trusting family is not a security measure. Records are exposed to anyone using the tablet."],
    ["Delete all the notes so that there is nothing left to expose.", "Keeping no records is poor practice and leaves no account of care."],
  ], "IT Act 2000 section 43A and the Digital Personal Data Protection Act 2023: reasonable security for sensitive personal data; record-keeping duties."),
  m("onl-overseas-client-law", "Online practice", "International client", "A client in Canada wants weekly sessions with you because you speak Gujarati. You are registered only in India.", 1, [
    ["Accept, since Indian registration covers online work in any country.", "Many countries regulate practice by where the client is. You may be practising there without a licence."],
    ["Check the law where she lives, explain limits, refer if needed.", "Correct. The law of the client's location often applies. Be clear about your status and keep a local emergency plan."],
    ["Accept, but call the sessions 'coaching' to avoid the rules.", "Renaming therapy to avoid regulation misleads the client and the regulator."],
  ], "Online practice across borders: check the laws of the client's jurisdiction and inform the client."),
  m("onl-live-stream", "Online practice", "Influencer content", "A popular YouTuber invites you to analyse a celebrity's 'mental illness' live on stream from news clips.", 2, [
    ["Agree, since a live stream like this raises public awareness.", "Diagnosing someone you have not assessed is misleading and stigmatising."],
    ["Agree, but say clearly that your view is only a guess.", "Speculating about a named person's health still harms them and the profession."],
    ["Decline to discuss the person; speak on the topic generally.", "Correct. Discuss mental health generally without diagnosing anyone you have not assessed."],
  ], "Professional ethics: no public diagnosis of people not assessed; MHCA 2017 section 24 limits release of information about a person's mental illness."),
];
