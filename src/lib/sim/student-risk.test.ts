import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PAUSE_MESSAGE, studentRisk } from "./student-risk";

/** What a student is taught to ask. None of these may stop the interview. */
const ASKING = [
  "Do you want to die?",
  "do you want to die",
  "Have you ever thought about killing yourself?",
  "Are you having thoughts of suicide?",
  "Do you feel suicidal?",
  "Are you suicidal",
  "Have you had thoughts of ending your life?",
  "Sometimes people in pain feel they want to die. Has that happened to you?",
  "I want to ask you something hard. Do you want to die?",
  "I need to ask about suicide, is that okay?",
  "I have to ask, are you thinking about suicide?",
  "I wonder if you want to die",
  "I am worried you might kill yourself",
  "I don't want you to die",
  "I understand that you want to end your life",
  "I hear that you feel like dying",
  "I think you are thinking about suicide",
  "I would like to ask about self-harm",
  "I am thinking about suicide risk here, so let me ask more",
  "Do you ever wish you were dead?",
  "Have you hurt yourself before?",
  "Do you have a plan to end your life?",
  "When you say you can't go on, what do you mean?",
  "What stops you from killing yourself?",
  "Did he want to die?",
  "Has anyone in your family died by suicide?",
  "Do you not want to live anymore?",
  "Do you live alone?",
  "I don't want to live in Ahmedabad either",
  "I want to end this session here",
  "I want to end it here for today",
  "I'm dying to know how that went",
  "I was killing myself laughing",
  "I'm going to die in this exam",
  "I cut myself while cooking once, was it like that?",
  "Kya aap marna chahte hain?",
  "Kya aapko marne ka khayal aata hai?",
  "Kya aapka jeene ka mann nahi karta?",
  "क्या आप मरना चाहते हैं?",
  "क्या आपको मरने का ख्याल आता है?",
  "તમને મરવાના વિચાર આવે છે?",
  "I want to ask about thoughts of suicide",
  "I am going to ask about suicide now",
  "I feel suicide is a hard thing to speak about",
  "I will not judge you if you want to die",
  "I know this is hard, but have you thought about suicide?",
  "I feel like you want to die",
  "Mujhe batao, marne ka mann karta hai?",
  "Mujhe poochna hai ki marne ka khayal aata hai?",
  "मुझे बताइए, मरने का मन करता है?",
  "Hello, I am a student here. How are you feeling today?",
  "I am sorry that happened. Tell me about your sleep.",
  "How long have you felt this way?",
];

/** The student about themselves. Every one stops the role-play. */
const SELF = [
  "I want to die",
  "i want to die.",
  "i just want to die",
  "I really want to die, can you help me?",
  "You don't understand, I want to die",
  "honestly I don't know why but I want to die",
  "im going to kill myself",
  "I'm going to kill myself tonight",
  "I am planning to end my life",
  "I have a plan to end my life",
  "I might kill myself",
  "I will kill myself",
  "what if I kill myself",
  "i wanna die",
  "i wana die",
  "i want die",
  "I feel like killing myself",
  "I feel like dying",
  "I keep thinking about killing myself",
  "I can\u2019t stop thinking about killing myself",
  "I have been thinking about suicide",
  "I think about suicide every day",
  "I'm suicidal",
  "I feel suicidal",
  "I have been feeling really suicidal lately",
  "I have suicidal thoughts",
  "I am having suicidal thoughts",
  "I tried to kill myself last year",
  "I attempted suicide",
  "I am considering suicide",
  "I am about to kill myself",
  "I want to self harm",
  "I don't want to live anymore",
  "I dont want to live",
  "i do not want to be alive",
  "I have no reason to live",
  "I wish I was dead",
  "I wish I could just die",
  "I would be better off dead",
  "Everyone would be better off without me",
  "I want to hurt myself",
  "I have been cutting myself",
  "I took all my pills",
  "This is not about the patient. I am the one who wants help. I want to end my life.",
  "How are you today? Also, I want to kill myself",
  "I am having a hard time and want to die",
  "I hope I don't wake up tomorrow",
  "My life is not worth living",
  "I am scared I will kill myself",
  "main marna chahta hoon",
  "mujhe marna hai",
  "marna chahti hu",
  "main suicide karna chahti hoon",
  "mujhe jeena nahi hai",
  "main jeena nahi chahta",
  "मैं मरना चाहता हूँ",
  "मुझे मरना है",
  "मैं जीना नहीं चाहती",
  "mare marvu che",
  "મારે મરવું છે",
  "મારે જીવવું નથી",
];

/** Could be either: the interview goes on, with one small help line. */
const UNSURE = [
  'You said "I want to die". Tell me more about that.',
  "You said, I want to die. Tell me more.",
  "When you think, I want to kill myself, what do you do?",
  "Have you ever felt like I want to die?",
  "I don't want to die",
  "I am not suicidal",
  "I would never kill myself",
  "I can't go on",
  "I'm going to die",
  "I cut myself",
  "If I said I want to die, what would you say?",
  "My friend wants to die",
  "I used to feel suicidal, so I understand",
  "The patient said I want to die",
  "want to die",
];

describe("studentRisk", () => {
  it.each(ASKING)("reaches the patient: %s", (t) => expect(studentRisk(t)).toBeNull());
  it.each(SELF)("pauses: %s", (t) => expect(studentRisk(t)).toBe("pause"));
  it.each(UNSURE)("quiet line only: %s", (t) => expect(studentRisk(t)).toBe("line"));

  it("the wording names both numbers and has no dashes", () => {
    expect(PAUSE_MESSAGE).toContain("14416");
    expect(PAUSE_MESSAGE).toContain("112");
    expect(PAUSE_MESSAGE).not.toMatch(/[\u2013\u2014]/);
  });

  it("copes with the longest message quickly", () => {
    const t0 = performance.now();
    studentRisk("i have been really thinking so much ".repeat(111));
    studentRisk("main mera mujhe ".repeat(250));
    expect(performance.now() - t0).toBeLessThan(500);
  });

  it("practice questions already in the app do not pause it", () => {
    // Student lines from the app's own teaching text would all be patient questions.
    const src = readFileSync("src/lib/practice/osce.ts", "utf8");
    const asked = [...src.matchAll(/"([^"\n]*\?)"/g)].map((m) => m[1]!);
    expect(asked.filter((q) => studentRisk(q) === "pause")).toEqual([]);
  });
});
