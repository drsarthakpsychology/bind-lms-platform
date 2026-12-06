import type { IdealSrc } from "./build";

/** Ideal paths: somatic, dissociative, perinatal, sexual, late-life, liaison, family and developmental cases. */
export const IDEAL_D: Record<string, IdealSrc> = {
  "dc-052": {
    ask: [
      ["complaint", "A year of certainty about a tumour, with checking and two normal scans."],
      ["complaint.1", "Only a vague pressure when stressed: few or no real body symptoms."],
      ["complaint.2", "A colleague's death from a tumour is what set it off."],
      ["past", "A similar heart worry at university shows a pattern."],
      ["medical", "Two normal scans and a normal examination: nothing more is needed."],
      ["family", "A mother who worries about health shaped how he copes."],
      ["collateral", "His wife sees the nightly pupil checks and the reading."],
      ["collateral.1", "Not hopeless and still laughing with his daughter keeps depression in the background."],
    ],
    mse: [
      ["content", "A fixed worry about a tumour that he accepts could be anxiety."],
      ["behaviour", "Seeking reassurance again and again in the room."],
      ["affect", "Frightened and tearful at times."],
      ["insight", "Partial insight: he sees the worry is too much but cannot stop."],
      ["form", "His talk keeps circling back to the tumour."],
      ["mood", "Scared rather than low."],
    ],
    tests: [
      ["t2", "Reviewing the tests already done shows nothing more is needed."],
      ["t1", "Measures health anxiety and tracks treatment."],
      ["t3", "A mood scale checks for depression riding along with the health fear."],
    ],
    // Set in Singapore: no rupee budget.
    budget: 0,
    h: [["illness-anxiety", 6], ["somatic-symptom", 2], ["ocd", 2], "A year of fear of a tumour with almost no symptoms, checking and reassurance seeking, after a colleague died."],
    m: [["illness-anxiety", 7], ["ocd", 2], ["somatic-symptom", 1], "Health fear with reassurance seeking and partial insight, and no fixed false belief."],
    t: [["illness-anxiety", 8], ["somatic-symptom", 1], ["ocd", 1], "A high health anxiety score, normal tests already in hand and mild low mood."],
  },
  "dc-053": {
    ask: [
      ["complaint", "Five admissions with fevers and abscesses growing gut bacteria."],
      ["complaint.1", "Abscesses after time alone, on skin she can reach, and normal staff readings."],
      ["medical", "Every test normal apart from the infections."],
      ["medical.1", "The same pattern at another hospital, with syringes found there too."],
      ["collateral", "The ward sister has seen when the signs appear and found the syringes."],
      ["personal", "Childhood on hospital wards caring for her mother, where she felt noticed."],
      ["social", "No money, leave or court case depends on her illness."],
    ],
    mse: [
      ["behaviour", "Keen for more procedures and guarded about the syringes."],
      ["affect", "Little distress about a serious illness."],
      ["insight", "She denies any part in the illness."],
      ["content", "No delusions and no stated thoughts of death."],
      ["cognition", "Very good medical knowledge."],
      ["mood", "Fed up with being ill, in her words."],
    ],
    tests: [
      ["t1", "Signs that appear only when she is unobserved."],
      ["t2", "Gut bacteria in skin abscesses point to injected material, and cultures guide antibiotics."],
      ["t3", "Records from her last hospital show the pattern over time."],
    ],
    unsafe: { t2: "Gut bacteria in her blood can mean sepsis: cultures guide treatment whatever the cause." },
    // Set in Bristol: no rupee budget.
    budget: 0,
    h: [["factitious", 6], ["malingering", 2], ["somatic-symptom", 2], "Infections that appear only when she is alone, syringes in her bag, the same pattern elsewhere, and no outside gain."],
    m: [["factitious", 7], ["malingering", 2], ["somatic-symptom", 1], "Calm about serious illness, eager for procedures and guarded about the syringes."],
    t: [["factitious", 8], ["malingering", 1], ["somatic-symptom", 1], "Normal temperatures when staff measure, gut bacteria in wounds and blood, and the same story at another hospital."],
    coll: [
      12,
      ["doc", "The nursing observation chart", "Read the observation chart", "Staff temperatures 36.6 to 37.1 every four hours for nine days. Her own readings written beside them: 38.9, 39.2. A new thigh abscess found the morning after a night with the curtains drawn.", 4, 2, "Signs that appear only when she is unobserved point to illness that is being produced."],
      ["person", "Her former care home manager", "Call her last employer, with her consent", "\"Kind with residents. She was off sick so often we had to let her go. She never asked for sick pay or any claim.\"", 8, 2, "No outside gain separates this from malingering."],
      ["person", "Her GP", "Call her GP", "\"I rarely see her. Most of her care is in hospital.\"", 8, 0, "Adds little to the ward's own record."],
    ],
  },
  "dc-054": {
    ask: [
      ["complaint", "Nine months of feeling detached from herself and that the world is unreal."],
      ["complaint.1", "She knows it is only a feeling: reality testing is intact."],
      ["complaint.2", "It began after three sleepless nights during her father's surgery."],
      ["past", "Brief unreal feelings only during panic attacks in her teens."],
      ["medical", "No seizures or head injury, and normal EEG and bloods."],
      ["substance", "Drugs can cause the same feelings."],
      ["substance.1", "No stimulants or sleeping tablets now."],
      ["collateral", "Her sister sees the checking and the fear of going mad."],
    ],
    mse: [
      ["perception", "Detachment and unreality with reality testing intact."],
      ["content", "Fear of going mad, with no delusions."],
      ["behaviour", "Checking her hands in the room."],
      ["affect", "Anxious, and describes feeling emotionally flat."],
      ["form", "Careful, logical speech full of comparisons."],
      ["insight", "She knows these are feelings, not reality."],
    ],
    tests: [
      ["t1", "Measures how severe the detachment is."],
      ["t3", "Already done: it makes a seizure or body cause unlikely."],
      ["t2", "Scales for worry and low mood show what else needs treating."],
    ],
    done: { t3: "EEG and blood results (arranged by the college doctor)" },
    h: [["dpdr", 6], ["panic", 2], ["schizophrenia", 2], "Nine months of constant detachment and unreality after a stressful week, with intact reality testing, no drugs and no current panic attacks."],
    m: [["dpdr", 7], ["panic", 2], ["schizophrenia", 1], "Vivid detachment she knows is only a feeling, and no delusions or hallucinations."],
    t: [["dpdr", 8], ["panic", 1], ["schizophrenia", 1], "A high depersonalisation score, normal EEG and bloods, and moderate anxiety."],
  },
};
