import { dayShort } from "@/components/clinic/format";

/**
 * The words of a decision about handed-in work, the same for case papers and
 * lecture tasks and the same as in the phone app: Accept, Send back, Not
 * accepted. With them the ready reasons for sending back (the app's twin:
 * apps/mobile/src/next/today/words.ts, askOf). Students read their own words
 * for a state ("Do it again"); these are the admin's. Pure.
 */
export const DECIDE = { accept: "Accept", sendBack: "Send back", refuse: "Not accepted" } as const;
/** The state afterwards. */
export const DECIDED = { accept: "Accepted", sendBack: "Sent back", refuse: "Not accepted" } as const;

export type Reason = { word: string; /** As a part of the sentence the student reads. */ say: string };

/** What can be wrong with the papers of an OPD day. Several can be picked. */
export const PAPER_REASONS: readonly Reason[] = [
  { word: "Page is blurry", say: "a page is blurry" },
  { word: "Patient name is visible", say: "the patient’s name can be read" },
  { word: "Pages are missing", say: "some pages are missing" },
  { word: "Wrong case", say: "this is a different case" },
  { word: "Treatment plan is missing", say: "the treatment plan is missing" },
];

/** What the student reads for the picked reasons. Empty when none is picked. */
export function paperSentence(picked: readonly Reason[], date: string): string {
  const all = picked.map((r) => r.say);
  if (!all.length) return "";
  const list = all.length < 2 ? all[0]! : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
  return `Your papers for ${dayShort(date)}: ${list}. Please send the whole PDF again.`;
}

/** Papers that are taken out and sent afresh. Each is a whole note. */
export const AGAIN_REASONS: readonly Reason[] = [
  { word: "File does not open", say: "The file does not open. Please send one clear PDF for each case." },
  { word: "Sent for the wrong day", say: "These papers are for a different day. Please send one clear PDF for each case." },
];

/** What can be wrong with a lecture task: the app's reasons. Each is a whole note. */
export const TASK_REASONS = ["Please write more.", "Please write it in your own words.", "A part of the task is missing."] as const;
