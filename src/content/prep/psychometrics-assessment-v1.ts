import type { PrepQuestion } from "@/lib/prep/types";
import { qx } from "./_qbx1";

const q = qx("psychometrics-assessment", "pma-v1", "assessment");

/** Psychometrics v1: choosing and reading tests and scales for real patients in an Indian clinic. */
export const QUESTIONS: PrepQuestion[] = [
  q.mcq(
    1,
    "case-vignette-scales",
    2,
    "MSN",
    "Meena, 42, scored 18 on the PHQ-9 at her first visit and 9 after six weeks of behavioural activation. At the first visit she scored 1 on the last item, about thoughts of being better off dead. How should the change be read?",
    ["She is now in full remission from depression", "No real change, as both are high", "The scale is unreliable after therapy", "A real improvement, but not yet remission"],
    3,
    "A fall of 9 points is well beyond the 5 points usually taken as meaningful change, and 9 sits in the mild band, so she has improved but has not reached remission, which is usually under 5. Full remission is therefore wrong. Saying both are high ignores the drop from moderately severe to mild. The PHQ-9 is designed to be repeated during treatment. Her earlier positive self-harm item still needs to be asked about at each review.",
  ),
  q.mcq(
    2,
    "case-vignette-scales",
    3,
    "MSN",
    "Mr Desai, 72, a retired accountant with 15 years of schooling, scores 18 on the MoCA. His neighbour, Mrs Bano, 70, who never went to school and cannot read, scores 17. What is the most careful reading?",
    ["His is low; hers needs a low-literacy test", "Both clearly have dementia of the same degree", "Her score is the more worrying of the two", "The MoCA cannot be used in people over 70"],
    0,
    "The MoCA expects reading, writing and schooling, so very low scores are common in people who never went to school, and a tool made for low literacy such as the Hindi Mental State Examination should be used for her. For a highly educated man, 18 is clearly low. Calling both dementia ignores education. Her score is not more worrying given her schooling. Age over 70 does not stop the MoCA being used.",
  ),
  q.mcq(
    3,
    "case-vignette-iq",
    2,
    "MSN",
    "Ishaan, 10, from a Gujarati-medium school in Surat, is referred for 'slow learning'. He speaks only Gujarati at home and school. The psychologist plans to test him with an English, language-heavy IQ test. What is the main problem?",
    ["The test is too short for a 10-year-old child", "A test in a second language underestimates his ability", "IQ tests cannot be used before age 12", "He should be tested only with projective tests"],
    1,
    "Testing a child in a language he does not use mixes language skill with reasoning and pulls the score down, so a test in his language or a non-verbal test such as Raven's matrices fits better. Test length is not the issue. IQ tests are standardised for children well below 12. Projective tests do not measure intelligence.",
  ),
  q.mcq(
    4,
    "case-vignette-id",
    3,
    "MSN",
    "Sonu, 14, scores in the range usually linked with mild intellectual disability on an IQ test. On the VSMS he travels to school alone by bus, buys groceries with correct change and helps in his father's shop. How should the finding be reported?",
    ["Mild intellectual disability, on the IQ score alone", "Moderate intellectual disability, needing care", "Low test score, adequate adaptive skills", "Ignore the VSMS, since IQ matters more"],
    2,
    "Intellectual disability needs both low intellectual functioning and deficits in adaptive functioning, and his adaptive skills appear adequate, so the diagnosis is not supported on this evidence; reporting both findings helps the school. Labelling it on IQ alone ignores the adaptive criterion. Moderate disability is not suggested by either result. The VSMS is central to the decision, not something to set aside.",
  ),
  q.mcq(
    5,
    "case-vignette-ybocs",
    2,
    "MSN",
    "Priya, 19, scored 26 on the Y-BOCS before treatment and 14 after twelve sessions of exposure and response prevention. Which statement is accurate?",
    ["Severe band to mild band: a clear response", "Her OCD is now in the extreme band", "There is no meaningful change", "The fall is due to the checklist, not to the severity items"],
    0,
    "A fall from 26 (severe band) to 14 (mild band) is a drop of over 40 percent, well past the third or so often used to define treatment response. The extreme band starts at 32. A 12-point fall is clearly meaningful. The checklist lists symptoms and is not part of the severity total.",
  ),
  q.mcq(
    6,
    "case-vignette-audit",
    2,
    "MSN",
    "Ramesh, 45, a driver, scores 22 on the AUDIT and reports morning shakes relieved by drinking. What does this score most suggest?",
    ["Low-risk drinking; give him a leaflet", "Increasing risk only; give simple advice", "The score is too high to be a valid result", "Possible dependence; refer for treatment"],
    3,
    "A total of 20 or more falls in the WHO zone that suggests possible dependence, and morning shakes support it, so he needs referral for full assessment and treatment, including planned detox. A leaflet is for the low-risk zone. Simple advice suits the increasing-risk zone. High scores are expected in heavy drinking and are not invalid.",
  ),
];
