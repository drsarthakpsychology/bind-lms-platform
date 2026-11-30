import type { PrepQuestion } from "@/lib/prep/types";
import { QUESTIONS as part1 } from "./developmental-part1";
import { QUESTIONS as part2 } from "./developmental-part2";
import { QUESTIONS as part3 } from "./developmental-part3";
import { QUESTIONS as part4 } from "./developmental-part4";
import { QUESTIONS as part5 } from "./developmental-part5";
import { QUESTIONS as part6 } from "./developmental-part6";
import { QUESTIONS_X01 } from "./developmental-x01";
import { QUESTIONS_X02 } from "./developmental-x02";
import { QUESTIONS_X03 } from "./developmental-x03";
import { QUESTIONS_X04 } from "./developmental-x04";
import { QUESTIONS_R6 } from "./developmental-r6";
import { QUESTIONS as eduR6 } from "./developmental-school-r6";
import { QUESTIONS as geriR6 } from "./developmental-ageing-r6";

/**
 * Foundations first: topics keep their order, and within each topic easier
 * questions come before harder ones (easy, medium, hard, very hard).
 */
function byLevel(qs: PrepQuestion[]): PrepQuestion[] {
  const order = new Map<string, number>();
  for (const q of qs) if (!order.has(q.topic)) order.set(q.topic, order.size);
  return [...qs].sort((a, b) => order.get(a.topic)! - order.get(b.topic)! || a.difficulty - b.difficulty);
}

/** Question bank · developmental. Parts are split by topic; ids are stable. */
export const QUESTIONS: PrepQuestion[] = byLevel([...part1, ...part2, ...part3, ...part4, ...part5, ...part6, ...QUESTIONS_X01, ...QUESTIONS_X02, ...QUESTIONS_X03, ...QUESTIONS_X04, ...eduR6, ...geriR6, ...QUESTIONS_R6]);
