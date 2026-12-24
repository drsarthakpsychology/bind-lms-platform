"use client";

import { QuizCheck } from "@/components/practice/quiz-check";
import { QUIZ_BANK } from "@/lib/quiz/quiz-bank";

/** Six questions from the quiz bank. Its own file, so the bank loads only when a level is done. */
export function QuickCheck() {
  return <QuizCheck items={QUIZ_BANK.slice(0, 6)} />;
}
