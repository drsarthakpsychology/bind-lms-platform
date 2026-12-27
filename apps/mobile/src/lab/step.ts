import type * as React from "react";

/** One question in a run: something to read, a question, up to five answers. */
export type Step = {
  id: string;
  /** The patient's words, a vignette, a headline: shown on a stone above the question. Never animated. */
  context?: string;
  /** A small word over the context ("Ward round", "Headline"). */
  contextLabel?: string;
  /** A still picture over the question (a scatter plot). */
  art?: React.ReactNode;
  prompt: string;
  options: string[];
  answer: number;
  /** Other options that are also right. */
  accept?: number[];
  /** Shows the helpline under the reading (it mentions suicide). */
  support?: boolean;
  /** Why the right answer is right. */
  why?: string;
  /** What happens for each option (ethics, best response): shown instead of `why` for the one chosen. */
  notes?: string[];
  /** The options are a scale or a set list: show them as written. */
  fixed?: boolean;
  /** Read after the result, on the layer ("What the law says"). */
  more?: { label: string; text: string };
};

export type RunResult = { id: string; picked: number; right: boolean };
