import type { QuickNote } from "../types";
import { CORE_BIO } from "./core-bio";
import { CORE_COGNITIVE } from "./core-cognitive";
import { CORE_DEVELOPMENTAL } from "./core-developmental";

/** Notes for the core fields outside the clinic: biological, cognitive, developmental, social, personality, motivation and emotion, history, Indian psychology. */
export const CORE_FIELDS: QuickNote[] = [...CORE_BIO, ...CORE_COGNITIVE, ...CORE_DEVELOPMENTAL];
