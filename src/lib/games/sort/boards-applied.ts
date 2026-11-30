import { exams } from "../tags";
import type { SortBoard, SortItem } from "./boards";

/**
 * Applied-field case Sort boards: head injury and the courts, living with a
 * long illness, and late life. Every tile is a short patient picture; ids use
 * their own prefix ("kx-") so they never clash with the other case boards.
 * Server code only: the answers are here.
 */

let n = 0;
const it = (text: string, why: string): SortItem => ({ id: `kx-${++n}`, text, why });

export const BOARDS_APPLIED: SortBoard[] = [
  {
    id: "sb-ap-1",
    title: "After the head injury",
    topic: "neurocognitive",
    difficulty: 3,
    module: "neurocognitive",
    objective: "Sort people after a head injury into brain injury, personality change, PTSD or feigning.",
    exams: exams("clin"),
    groups: [
      { dx: "tbi-ncd", threshold: null, items: [
        it("A biker, six months after a crash with three days of amnesia, is slow and forgets his work list", "Slow processing and poor memory after a long post-traumatic amnesia fit a neurocognitive disorder from brain injury. The amnesia length marks a severe injury."),
        it("A rider, after a coma score of 9, cannot plan a simple meal since the accident", "Planning loss after a moderate injury is a lasting cognitive change. It follows the injury and fits a neurocognitive disorder due to brain injury."),
        it("A clerk's test scores are low but steady, with good effort on validity checks", "Steady low scores with good effort point to real cognitive loss. Passing validity tests argues against feigning."),
        it("A girl, after a fall from a terrace, mixes up words and loses her place in tasks", "New language and attention problems after a fall with head injury fit brain injury. The change began right after the event."),
      ] },
      { dx: "personality-change", threshold: null, items: [
        it("A shy banker became crude and joked with strangers after a frontal contusion", "A marked change from his usual personality, caused by frontal damage, is personality change due to a medical condition. His memory was spared."),
        it("Since a road accident, a calm teacher flies into rages over small things", "New, lasting irritability after brain injury, unlike his past self, fits personality change. The rages are not tied to trauma reminders."),
        it("After surgery for a frontal bleed, a busy mother now sits all day without interest", "Apathy from frontal damage, a change from how she was, fits personality change. Ask about sadness and guilt to separate it from depression."),
        it("A careful accountant spent his savings on a whim after his head injury", "Disinhibited, impulsive choices that are new since the injury fit personality change from orbitofrontal damage."),
      ] },
      { dx: "ptsd", threshold: null, items: [
        it("A bus driver relives the crash in flashbacks and avoids the highway, three months on", "Intrusions and avoidance tied to the crash for over a month are PTSD. His thinking tests are normal."),
        it("A woman jumps at every horn and cannot sleep since the accident two months ago", "Hyperarousal tied to the traumatic event fits PTSD. A brain injury does not explain the startle to reminders."),
        it("A pillion rider has nightmares of the truck and will not sit on a bike again", "Trauma nightmares and avoidance of reminders are PTSD clusters. They can occur with or without a brain injury."),
        it("A cyclist feels numb and cut off from family since being hit, with normal scans", "Negative mood and detachment after trauma, with no brain change, fit PTSD."),
      ] },
      { dx: "malingering", threshold: null, items: [
        it("A man seeking compensation scores far below chance on a two-choice memory test", "Below-chance scores mean choosing wrong answers on purpose. With a clear gain, this suggests malingering."),
        it("After a minor bump, a claimant says he forgot his own name but drives himself home", "Claimed loss far out of line with a minor injury and with what he can do points to feigning. Courts ask for validity testing."),
        it("A worker's claimed memory loss is severe at each insurance hearing but absent at his cricket club", "Symptoms that track an outside gain, not the illness, suggest malingering. Look at the pattern over time."),
        it("A man says he cannot count to ten in clinic but runs his shop's accounts", "A claimed loss that does not match daily life is a sign of feigning. Collateral history shows the mismatch."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR major or mild NCD due to traumatic brain injury", "DSM-5-TR personality change due to another medical condition", "DSM-5-TR PTSD criteria", "DSM-5-TR malingering"],
  },
  {
    id: "sb-ap-2",
    title: "Living with a long illness",
    topic: "health",
    difficulty: 2,
    module: "applied",
    objective: "Sort patients with a medical illness into psychological factors, adjustment, depression from the illness, or illness anxiety.",
    exams: exams("core"),
    groups: [
      { dx: "psych-factors", threshold: null, items: [
        it("A man with diabetes skips insulin on days of family fights and his sugar spikes", "Stress and behaviour that worsen a known medical illness fit psychological factors affecting a medical condition. There is no separate mental disorder here."),
        it("A woman's asthma attacks come during exam weeks when she stops her inhaler", "Stress and missed treatment worsening asthma are psychological factors affecting a medical condition."),
        it("A trader with high BP refuses tablets because he 'feels fine' and has had a stroke scare", "A belief that leads him to skip treatment and puts his health at risk fits psychological factors affecting a medical condition."),
        it("A clerk's ulcer pain flares when work deadlines pile up and he eats nothing all day", "Stress and eating habits worsening a real illness fit psychological factors. Treat the stress and the habit together."),
      ] },
      { dx: "adjustment", threshold: null, items: [
        it("Weeks after a cancer diagnosis, a teacher cries most days and has stopped going to school", "Distress beyond what is expected, starting within weeks of the diagnosis and short of depression, fits adjustment disorder."),
        it("A young man starting dialysis is tense, irritable and fighting with his family, but eats and sleeps", "Emotional strain soon after a major medical stressor, without a full depressive episode, is adjustment disorder."),
        it("After a heart attack, a shopkeeper worries and snaps at family for a month", "Worry and irritability that began with the illness and do not meet other criteria fit adjustment disorder."),
        it("A girl newly told she has epilepsy skips college for a few weeks out of shame", "Distress and avoidance tied to a recent diagnosis, of short duration, fit adjustment disorder."),
      ] },
      { dx: "depression-medical", threshold: null, items: [
        it("A woman with an underactive thyroid is low, slowed and gaining weight, and lifts with thyroxine", "Low mood caused by the body effects of hypothyroidism that lifts with treatment fits depression due to another medical condition."),
        it("Weeks after a left frontal stroke, a man is low, tearful and has lost interest in everything", "Depression directly linked to a stroke's effects on the brain can be depression due to another medical condition."),
        it("A man with Parkinson's disease grows low and loses interest as his illness advances", "Depression is common in Parkinson's and can be caused by the disease itself. It is more than reaction to the diagnosis."),
        it("A woman with Cushing's syndrome becomes low and hopeless as her cortisol rises", "Raised cortisol can cause depression directly. Treating the medical cause is part of the plan."),
      ] },
      { dx: "illness-anxiety", threshold: null, items: [
        it("A healthy man has checked his pulse daily for a year, sure he has heart disease, with normal tests", "Long-standing fear of having a serious illness with few or no symptoms is illness anxiety disorder."),
        it("A woman reads about cancer for hours and visits a new doctor every week, though scans are clear", "Health worry with checking and doctor shopping despite clear tests fits illness anxiety disorder."),
        it("A man fears he has HIV and asks for tests every month, though every result is negative", "Persistent fear despite negative tests, without real symptoms, is illness anxiety disorder."),
        it("A student avoids hospitals and news for fear of hearing she has a brain tumour", "Illness anxiety can be care-avoidant as well as care-seeking. The fear has lasted for many months."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR psychological factors affecting other medical conditions", "DSM-5-TR adjustment disorders", "DSM-5-TR depressive disorder due to another medical condition", "DSM-5-TR illness anxiety disorder"],
  },
  {
    id: "sb-ap-3",
    title: "Older and slipping?",
    topic: "neurocognitive",
    difficulty: 2,
    module: "lifespan",
    objective: "Sort older adults with memory or mood complaints into mild NCD, depression, grief or delirium.",
    exams: exams("core"),
    groups: [
      { dx: "mild-ncd", threshold: null, items: [
        it("A retired clerk of 74 now needs a list for the market, but still does his banking alone", "A modest decline that needs more effort or aids but leaves independence intact is mild neurocognitive disorder."),
        it("A woman of 70 repeats a story to the same friend, uses phone reminders and still cooks for all", "Noticeable memory slips with compensation and full daily function fit mild neurocognitive disorder."),
        it("A man of 77 has slowly lost words over two years but manages his pension and travel", "Slow, gradual change with independence kept points to mild, not major, neurocognitive disorder."),
        it("A teacher of 72 scores a little below norms for her age on memory tests, mood normal", "Test scores a little below age norms with normal mood and independence fit mild NCD. Recheck yearly."),
      ] },
      { dx: "mdd", threshold: null, items: [
        it("A widower of 70 says his memory is gone, answers 'I don't know' and feels a burden", "Loud memory complaints, giving up on tests and feeling a burden point to depression with cognitive symptoms. Ask about suicide."),
        it("A woman of 68 has woken at 3 am for a month, lost weight and lost all interest in her grandchildren", "Early waking, weight loss and loss of interest for weeks form a depressive episode."),
        it("A man of 75 complains of aches everywhere, sleeps badly and says life has no point", "In older people depression often shows through body complaints and hopelessness. 'Life has no point' means ask about suicide."),
        it("A woman of 80 stopped her prayers and meals for a month after a fall, and feels worthless", "Worthlessness and loss of interest after a life change, lasting weeks, fit depression."),
      ] },
      { dx: "bereavement", threshold: null, items: [
        it("Two months after her husband died, a woman of 72 cries in waves but enjoys her grandson", "Waves of sadness tied to the loss, with pleasure and self-worth kept, are normal grief."),
        it("A man of 76 misses his wife daily but still goes to the temple and meets friends", "Yearning with ongoing social life and function is expected grief, not a disorder."),
        it("A woman of 69 forgets things more since her son died last month, but her tests are normal", "Brief poor concentration in early grief with normal testing is common in bereavement."),
        it("A man of 80 laughs at old stories of his late brother at the family gathering", "Moments of warmth and humour about the person are typical of normal grief."),
      ] },
      { dx: "delirium", threshold: null, items: [
        it("A woman of 81 became confused and drowsy over two days after a new sleeping tablet", "Sudden confusion and drowsiness after a new sedative is delirium until proved otherwise. She needs a doctor now."),
        it("A man of 78 with a chest infection is muddled at night but clearer each morning", "Confusion that fluctuates with a medical illness is a hallmark of delirium."),
        it("After hip surgery, a woman of 85 picks at the sheets and sees insects on the wall", "Acute confusion with visual hallucinations after surgery points to delirium. It is a medical emergency."),
        it("A man of 74 who stopped drinking suddenly is shaking, sweating and disoriented", "Disorientation with tremor and sweating after stopping alcohol suggests withdrawal delirium. It needs urgent medical care."),
      ] },
    ],
    thresholds: null,
    refs: ["DSM-5-TR mild neurocognitive disorder", "DSM-5-TR major depressive disorder", "DSM-5-TR uncomplicated bereavement", "DSM-5-TR delirium"],
  },
];
