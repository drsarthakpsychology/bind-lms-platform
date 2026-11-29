import type { PrepQuestion } from "@/lib/prep/types";
import { ALL, NMS, qx } from "./qbx3-kit";

/** Cognitive r6: sensory memory, consolidation, autobiographical and prospective memory. */
const { mcq, ar } = qx("cognitive", NMS, "learning-memory");

export const QUESTIONS_R6: PrepQuestion[] = [
  mcq("cog-r6-01", "sensory-memory", 2,
    "In Sperling's partial report task, people shown a grid of 12 letters for a split second could report almost any one row when a tone signalled it at once. This showed that",
    ["short term memory holds about twelve items", "iconic memory briefly holds most of the display", "letters are stored by sound from the start", "attention filters the grid before it is seen"], 1,
    "Partial report showed that nearly the whole display is briefly available in iconic memory, but it fades within about a second, before it can all be reported. Short term memory holds far fewer than twelve items, which is why whole report gave only about four. Storage by sound comes later, after the letters are read. The finding is that much more is seen than can be reported, the opposite of filtering before sight.",
    { exams: ALL, ref: "Sperling 1960" }),
  mcq("cog-r6-02", "sensory-memory", 3,
    "Compared with iconic memory, echoic memory",
    ["lasts longer, for a few seconds", "holds far less than a single sound", "is stored in the visual cortex", "fades within about a tenth of a second"], 0,
    "Echoic memory holds sounds for roughly two to four seconds, longer than the under a second of iconic memory, which helps us catch the end of a spoken sentence. It holds whole sound patterns, not less than one sound. It depends on the auditory cortex, not the visual cortex. Fading within a tenth of a second is too short even for iconic memory.",
    { exams: ALL, ref: "Darwin, Turvey and Crowder 1972" }),
  ar("cog-r6-03", "consolidation", 3,
    "After a head injury, people often lose memories of the minutes just before it but keep older memories.",
    "New memories need time to be consolidated into a stable form, and the injury interrupts this process.",
    0,
    "Both are true and R explains A. Short retrograde amnesia for the moments before a blow, with older memories intact, fits the idea that fresh traces are fragile until consolidated. This temporal gradient is also seen after electroconvulsive therapy and in Ribot's law, where older memories are the most resistant.",
    { ref: "Ribot; Muller and Pilzecker; standard texts" }),
  mcq("cog-r6-04", "autobiographical-memory", 2,
    "When older adults recall their life, they report more memories from about age 10 to 30 than from other periods. This is called the",
    ["recency effect", "reminiscence bump", "telescoping effect", "infantile amnesia"], 1,
    "The reminiscence bump is the peak of memories from adolescence and early adulthood, a time of many firsts and identity forming events. The recency effect would favour the last few years. Telescoping is misdating events as more recent than they were. Infantile amnesia is the near absence of memories from before about age three.",
    { exams: ALL, ref: "Rubin, Wetzler and Nebes 1986" }),
  mcq("cog-r6-05", "prospective-memory", 2,
    "Remembering to take a tablet when you see your toothbrush in the morning is an example of",
    ["time based prospective memory", "retrospective episodic memory", "event based prospective memory", "procedural memory"], 2,
    "Prospective memory is remembering to do something in the future. When a cue in the world, here the toothbrush, triggers it, it is event based. Time based prospective memory relies on a clock time, such as 'at 9 pm', and is usually harder. Retrospective memory is for past events. Procedural memory is for skills.",
    { exams: ALL, ref: "Einstein and McDaniel 1990" }),
  mcq("cog-r6-06", "autobiographical-memory", 3,
    "Flashbulb memories, such as where people were when they heard shocking national news, are best described as",
    ["perfectly accurate records that never change", "vivid and held with confidence, but often inaccurate", "memories that are lost within a few days", "purely semantic facts with no personal detail"], 1,
    "Studies that tested people soon after an event and again years later found that details often changed, while vividness and confidence stayed high. So they are not perfectly accurate records. They last for years, not days. They are full of personal context, such as where one was and who told one, so they are not purely semantic.",
    { exams: ALL, ref: "Brown and Kulik 1977; Neisser and Harsch 1992" }),
];
