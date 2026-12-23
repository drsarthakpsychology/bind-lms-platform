/**
 * Why a wrong pick does not fit, written for that one question: fast facts,
 * lesson patients and famous cases. Keyed by the card (tool|item), then by the
 * option's own words, so moving the options around never mixes the lines up.
 * wrong-picks.test.ts fails when an option is reworded and its line is lost.
 */
import { CASE_LINES_1 } from "./wrong-picks-cases1";
import { CASE_LINES_2 } from "./wrong-picks-cases2";
import { CASE_LINES_3 } from "./wrong-picks-cases3";
import { FACT_LINES_1 } from "./wrong-picks-facts-1";
import { FACT_LINES_2 } from "./wrong-picks-facts-2";
import { FACT_LINES_3 } from "./wrong-picks-facts2";
import { FACT_LINES_4 } from "./wrong-picks-facts2b";
import { LESSON_LINES } from "./wrong-picks-lessons";

export type WrongLines = Record<string, Record<string, string>>;

export const WRONG_LINES: WrongLines = { ...CASE_LINES_1, ...CASE_LINES_2, ...CASE_LINES_3, ...LESSON_LINES, ...FACT_LINES_1, ...FACT_LINES_2, ...FACT_LINES_3, ...FACT_LINES_4 };

export const wrongPickLine = (key: string, picked: string): string | undefined => WRONG_LINES[key]?.[picked];
