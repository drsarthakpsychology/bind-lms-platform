import type { AdaptiveItem, ToolDef } from "../types";

/**
 * Adaptive behaviour, a VSMS-style ANALOGUE. REAL (general knowledge of
 * age-level adaptive scales): an informant interview, items grouped by year
 * level, a basal level, credit for items passed above it, social age, and
 * social quotient = social age divided by age, times 100. SELF-WRITTEN:
 * every item (none is taken from the Vineland Social Maturity Scale or any
 * Indian adaptation), the four-items-per-year layout (3 months each), the
 * pass rules, the SQ bands and the clients. Practice numbers, not norms.
 */

const L = (level: number, texts: string[]): AdaptiveItem[] => texts.map((text, i) => ({ id: `y${level}-${i + 1}`, level, text }));

export const ADAPTIVE: ToolDef = {
  id: "adaptive",
  name: "Everyday skills scale (practice form)",
  short: "Ask a parent what the child does each day. Work out social age and SQ.",
  source: "Practice items written for this lab. Not the items or norms of any published scale.",
  kind: "adaptive",
  monthsPerItem: 3,
  items: [
    ...L(1, ["Holds out an arm or leg to help while being dressed", "Points to ask for something they want", "Feeds self a piece of roti or a biscuit", "Moves along holding the furniture"]),
    ...L(2, ["Takes off own chappals", "Eats with a spoon, spilling some", "Tells an adult when they need the toilet, most days", "Plays next to other children for a few minutes"]),
    ...L(3, ["Puts on a loose shirt or frock, needing help only with buttons", "Washes and dries hands when told", "Climbs stairs one foot to a step, holding the rail", "Joins in a simple game like rolling a ball back and forth"]),
    ...L(4, ["Does up own front buttons", "Goes alone to a neighbour's house in the same lane", "Uses the toilet without help, day and night", "Waits for a turn in a group game without reminders"]),
    ...L(5, ["Brushes teeth without help", "Takes a message to someone in another room and brings back the answer", "Dresses fully except tying laces or a dupatta", "Pours water from a jug into a glass without much spilling"]),
    ...L(6, ["Bathes, with an adult only checking", "Buys one thing at the nearby shop with the exact money", "Knows the home address or a parent's phone number", "Helps with a small house job like laying out plates"]),
    ...L(7, ["Ties own shoelaces", "Spreads butter or chutney with a knife", "Plays a board game like ludo by the rules", "Goes alone to a school or tuition close by"]),
    ...L(8, ["Reads short signs or notices for own use", "Counts the change after a small purchase", "Phones a family member on their own", "Makes a simple snack like bread and jam alone"]),
  ],
  bands: [
    { min: 90, max: 200, label: "Within the expected range", meaning: "Everyday skills are about where expected for age." },
    { min: 70, max: 89, label: "Below the expected range", meaning: "Some everyday skills are below what is expected for age. Look at which areas, and at the reasons." },
    { min: 0, max: 69, label: "Well below the expected range", meaning: "Everyday skills well below what is expected for age. Needs a full assessment of thinking and everyday skills." },
  ],
  script: [
    {
      title: "Who you ask",
      lines: [
        "Interview the person who knows the child best day to day, usually a parent. The child need not be present.",
        "Ask what the child usually does, not what they could do if pushed or did once.",
        "Use open questions: \"Tell me about bath time,\" not \"Can he bathe himself?\"",
      ],
    },
    {
      title: "Where you start and stop",
      lines: [
        "Start two year levels below the child's age, or lower if you expect a delay.",
        "If any item at the starting level is failed, go down a level until one level is fully passed. That is the basal level.",
        "Go up until a whole level is failed, or you reach the top of the form.",
      ],
    },
    {
      title: "Pass or fail",
      lines: [
        "Pass: does it usually, without help, when there is the chance.",
        "Fail: needs help, does it only sometimes, or not yet.",
        "If an adult always does it for the child, ask whether the child does it when allowed. Pass only if the informant has seen it.",
        "Score what the child does now. A skill lost during an illness is a fail today; note it.",
      ],
    },
    {
      title: "Scoring",
      lines: [
        "Basal level: the highest year level where every item, and every item below it, is passed.",
        "Social age in months: basal level times 12, plus 3 months for each item passed above the basal level.",
        "Social quotient (SQ): social age divided by actual age, times 100. Use months for both. Round to a whole number.",
      ],
    },
    {
      title: "Common errors",
      lines: [
        "Counting \"he can, but I do it for him\" as a pass without checking.",
        "Forgetting passes above the first failed item.",
        "Mixing years and months in the SQ.",
        "Calling a low SQ intellectual disability. That diagnosis needs intellectual testing, everyday skills and onset in childhood together.",
      ],
    },
  ],
  checks: [
    {
      id: "ad-a1",
      prompt: "Mother says, \"She can bathe herself, but I bathe her because it is faster.\" Has she seen it?",
      options: [
        { id: "a", text: "Pass it, she says the child can." },
        { id: "b", text: "Ask whether she has seen the child bathe alone recently. Pass only if she has." },
        { id: "c", text: "Fail it." },
      ],
      answer: "b",
      why: "The rule is what the child does when allowed, as the informant has seen.",
    },
    {
      id: "ad-a2",
      prompt: "An item at the starting level is failed. What do you do?",
      options: [
        { id: "a", text: "Go down a level until one level is fully passed." },
        { id: "b", text: "Take the starting level as basal anyway." },
        { id: "c", text: "Skip that item." },
      ],
      answer: "a",
      why: "The basal level must be a level with every item passed.",
    },
    {
      id: "ad-a3",
      prompt: "Social age 54 months, actual age 6 years. SQ?",
      options: [
        { id: "a", text: "9" },
        { id: "b", text: "75" },
        { id: "c", text: "90" },
      ],
      answer: "b",
      why: "6 years is 72 months. 54 divided by 72, times 100, is 75.",
    },
  ],
  protocols: [
    {
      id: "ad-aarav",
      title: "Aarav, late to talk",
      level: 1,
      client: {
        name: "Aarav Patel (informant: his mother)",
        age: "5 years 0 months",
        setting: "Child development clinic, Surat",
        referral: "The paediatrician asks: \"Speech delay. How are his everyday skills overall?\"",
        observations: "His mother gave clear examples. Aarav played with blocks in the room, brought a toy to show the tester and used single words and gestures.",
      },
      ageMonths: 60,
      from: 2,
      to: 6,
      reports: {
        "y2-1": { said: "Yes, he kicks them off at the door.", pass: true },
        "y2-2": { said: "Uses a spoon every meal, a bit messy.", pass: true },
        "y2-3": { said: "Tugs me to the bathroom, every day.", pass: true },
        "y2-4": { said: "Plays near his cousins happily.", pass: true },
        "y3-1": { said: "Puts on his T-shirt, I do the buttons.", pass: true },
        "y3-2": { said: "Washes his hands when told and wipes them on the towel.", pass: true },
        "y3-3": { said: "Climbs our stairs one foot each step, holding on.", pass: true },
        "y3-4": { said: "Rolls the ball back to his sister.", pass: true },
        "y4-1": { said: "Does his own shirt buttons now.", pass: true },
        "y4-2": { said: "Goes to his nani's house two doors away by himself.", pass: true },
        "y4-3": { said: "Uses the toilet alone, day and night.", pass: true },
        "y4-4": { said: "He grabs, he doesn't wait for his turn yet.", pass: false },
        "y5-1": { said: "I still brush for him, he only chews the brush.", pass: false },
        "y5-2": { said: "He can't really carry a message, he forgets.", pass: false },
        "y5-3": { said: "Dresses himself except laces.", pass: true },
        "y5-4": { said: "Spills most of it.", pass: false },
        "y6-1": { said: "No, I bathe him.", pass: false, why: "She has not seen him bathe alone." },
        "y6-2": { said: "No.", pass: false },
        "y6-3": { said: "No.", pass: false },
        "y6-4": { said: "Only if I hand him each plate.", pass: false },
      },
      expect: { basal: 3, credits: 4, socialAgeMonths: 48, sq: 80, band: "Below the expected range" },
      interpret: {
        prompt: "Which reading holds up?",
        options: [
          { id: "a", text: "Everyday skills a little below what is expected for his age, with self-care stronger than skills that rely on language and waiting; this fits a speech delay but needs a fuller developmental assessment.", ok: true, why: "It describes the pattern and links it to the referral without a diagnosis." },
          { id: "b", text: "He has an intellectual disability.", ok: false, why: "An SQ alone never makes that diagnosis, and his delay may be mostly language." },
          { id: "c", text: "He is fine, as he does most self-care.", ok: false, why: "An SQ of 80 is below the expected range on this form." },
        ],
      },
      report: {
        referral: ["speech", "paediatric", "everyday skills"],
        observed: ["blocks", "toy", "gesture", "single words"],
        model:
          "From an interview with Aarav's mother on the practice everyday skills form, his basal level is 3 years, with 4 more items passed above it, giving a social age of 48 months and an SQ of 80 at an age of 60 months, below the expected range on this form. He manages most self-care, such as toileting and buttons, but struggles with taking messages, waiting his turn and brushing his teeth. In the room he played with blocks, showed a toy to the tester and used single words and gestures. In answer to the paediatrician, his everyday skills are a little behind, mostly in areas that rely on language. These are practice numbers and an SQ does not make a diagnosis. I recommend a full developmental assessment, including speech and language.",
      },
    },
    {
      id: "ad-meera",
      title: "Meera, after the hospital stay",
      level: 2,
      client: {
        name: "Meera Joshi (informant: her father)",
        age: "7 years 6 months",
        setting: "Paediatric rehabilitation unit, Nagpur",
        referral: "The rehabilitation doctor asks: \"Back home after six weeks in hospital for encephalitis. Where are her daily skills now?\"",
        observations: "Her father was precise and often compared now with before the illness. Meera sat on his lap, tired easily and answered simple questions with a few words.",
      },
      ageMonths: 90,
      from: 4,
      to: 8,
      reports: {
        "y4-1": { said: "Yes, she does her buttons.", pass: true },
        "y4-2": { said: "She goes to the neighbour's house in our lane alone.", pass: true },
        "y4-3": { said: "Toilet alone, day and night.", pass: true },
        "y4-4": { said: "Waits her turn with her brother.", pass: true },
        "y5-1": { said: "Brushes her own teeth.", pass: true },
        "y5-2": { said: "Takes messages to her grandmother and back.", pass: true },
        "y5-3": { said: "Dresses herself, not laces.", pass: true },
        "y5-4": { said: "Pours her own water.", pass: true },
        "y6-1": { said: "She used to bathe herself. Since the hospital her mother bathes her; she can't stand long.", pass: false, why: "A skill lost during the illness is a fail today. Note it in the report." },
        "y6-2": { said: "Buys a biscuit packet at the corner shop with the coins.", pass: true },
        "y6-3": { said: "Knows our address by heart.", pass: true },
        "y6-4": { said: "Lays out plates. Sometimes she forgets.", pass: false, why: "Only sometimes is a fail." },
        "y7-1": { said: "Ties her laces.", pass: true },
        "y7-2": { said: "No, we don't give her a knife.", pass: false },
        "y7-3": { said: "Ludo, no, she loses track now.", pass: false },
        "y7-4": { said: "We take her to tuition.", pass: false },
        "y8-1": { said: "Not yet.", pass: false },
        "y8-2": { said: "No.", pass: false },
        "y8-3": { said: "No.", pass: false },
        "y8-4": { said: "No.", pass: false },
      },
      expect: { basal: 5, credits: 3, socialAgeMonths: 69, sq: 77, band: "Below the expected range" },
      interpret: {
        prompt: "Which reading holds up?",
        options: [
          { id: "a", text: "Below the expected range now, with skills lost since the illness; a baseline to track recovery, not a fixed level.", ok: true, why: "It reads the SQ in the light of a recent brain illness and plans a repeat." },
          { id: "b", text: "Her SQ of 77 shows a lifelong delay.", ok: false, why: "Her father describes skills she had before the illness. This is a change, not a lifelong level." },
          { id: "c", text: "Count bathing as a pass because she did it before.", ok: false, why: "Score what she does now; note the loss in words." },
        ],
      },
      report: {
        referral: ["encephalitis", "hospital", "rehabilitation", "daily skills"],
        observed: ["lap", "tired", "few words", "father"],
        model:
          "From an interview with Meera's father on the practice everyday skills form, her basal level is 5 years, with 3 more items passed above it, giving a social age of 69 months and an SQ of 77 at an age of 90 months, below the expected range on this form. Her father describes skills she has lost since the illness, such as bathing herself and following a board game. She sat on his lap, tired easily and answered in a few words. In answer to the rehabilitation doctor, her daily skills are below her age at present, after her encephalitis. These are practice numbers and a single score cannot predict recovery. I recommend using this as a baseline and repeating the interview in three months, alongside a full assessment of her thinking skills.",
      },
    },
    {
      id: "ad-kabir",
      title: "Kabir, scattered skills",
      level: 3,
      client: {
        name: "Kabir Singh (informant: his grandmother)",
        age: "8 years 0 months",
        setting: "School health check, government school, Amritsar",
        referral: "The class teacher asks: \"Struggles to keep up in class. Is he slow?\"",
        observations: "His grandmother looks after him while his parents work in Dubai. She was unsure on some items and twice said \"I do it for him, he is the only grandson.\" Kabir chatted easily with the tester.",
      },
      ageMonths: 96,
      from: 3,
      to: 8,
      reports: {
        "y3-1": { said: "Puts on his kurta, needs help with the buttons only sometimes.", pass: true },
        "y3-2": { said: "Washes hands without being told.", pass: true },
        "y3-3": { said: "Runs up the stairs.", pass: true },
        "y3-4": { said: "Plays ball games all evening.", pass: true },
        "y4-1": { said: "Does his own buttons.", pass: true },
        "y4-2": { said: "Goes to his friend's house in our lane.", pass: true },
        "y4-3": { said: "Toilet alone, always.", pass: true },
        "y4-4": { said: "Waits his turn at cricket.", pass: true },
        "y5-1": { said: "I brush his teeth. He can, but he plays with the water.", pass: false, why: "She does it for him and has not seen him do it properly alone." },
        "y5-2": { said: "Takes messages to the neighbours and back.", pass: true },
        "y5-3": { said: "Dresses fully, only laces left.", pass: true },
        "y5-4": { said: "Pours his own water.", pass: true },
        "y6-1": { said: "I bathe him, he is the only grandson. I have never let him.", pass: false, why: "Not seen, so not passed. Note the lack of chance." },
        "y6-2": { said: "Buys his own chips at the shop with the exact coins.", pass: true },
        "y6-3": { said: "Knows his father's mobile number by heart.", pass: true },
        "y6-4": { said: "Lays out plates for everyone at dinner.", pass: true },
        "y7-1": { said: "He wears chappals, no laces.", pass: false },
        "y7-2": { said: "No, I do it.", pass: false },
        "y7-3": { said: "Plays ludo properly, wins too.", pass: true },
        "y7-4": { said: "I walk him to school.", pass: false },
        "y8-1": { said: "No, he can't read signs.", pass: false },
        "y8-2": { said: "He counts the change from the chips money.", pass: true },
        "y8-3": { said: "Talks to his parents on video, but I dial for him.", pass: false, why: "She dials, so he does not phone on his own yet: fail." },
        "y8-4": { said: "No.", pass: false },
      },
      expect: { basal: 4, credits: 8, socialAgeMonths: 72, sq: 75, band: "Below the expected range" },
      interpret: {
        prompt: "His SQ is 75. Which reading holds up?",
        options: [
          { id: "a", text: "Below the expected range on this form, but several fails are about lack of chance (bathing, brushing, walking to school), and his social and money skills are near his age; the low score partly reflects care habits. Needs a fuller look before any conclusion about learning.", ok: true, why: "It reads the pattern and the reasons behind the fails." },
          { id: "b", text: "He is slow, as the teacher thinks.", ok: false, why: "An SQ cannot answer that, and much of his score reflects what he is allowed to do." },
          { id: "c", text: "Score him as passing the items his grandmother does for him.", ok: false, why: "The rule is to pass only what she has seen. Report the lack of chance in words instead." },
        ],
      },
      report: {
        referral: ["class", "teacher", "keep up", "slow"],
        observed: ["chatted", "grandmother", "unsure", "only grandson"],
        model:
          "From an interview with Kabir's grandmother on the practice everyday skills form, his basal level is 4 years, with 8 more items passed above it, giving a social age of 72 months and an SQ of 75 at an age of 96 months, below the expected range on this form. His skills are scattered: he plays ludo by the rules, buys things and counts his change, but several fails are tasks his grandmother does for him, such as bathing and brushing. He chatted easily with the tester. About the teacher's concern that he struggles to keep up, this score partly reflects care habits rather than ability. These are practice numbers, and an SQ is not a measure of learning or intelligence. I recommend giving him chances to do these tasks at home and an assessment of his reading and learning at school.",
      },
    },
  ],
};
