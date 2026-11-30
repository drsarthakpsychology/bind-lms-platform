import type { QuickNote } from "../types";
import { CORE_BIO } from "./core-bio";
import { CORE_COGNITIVE } from "./core-cognitive";
import { CORE_DEVELOPMENTAL } from "./core-developmental";
import { CORE_SOCIAL } from "./core-social";
import { CORE_PERSONALITY } from "./core-personality";
import { CORE_MOTIVATION } from "./core-motivation";
import { CORE_HISTORY } from "./core-history";
import { CORE_INDIAN } from "./core-indian";

/** Notes for the core fields outside the clinic: biological, cognitive, developmental, social, personality, motivation and emotion, history, Indian psychology. */
export const CORE_FIELDS: QuickNote[] = [...CORE_BIO, ...CORE_COGNITIVE, ...CORE_DEVELOPMENTAL, ...CORE_SOCIAL, ...CORE_PERSONALITY, ...CORE_MOTIVATION, ...CORE_HISTORY, ...CORE_INDIAN];
