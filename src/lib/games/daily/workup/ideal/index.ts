import type { IdealSrc } from "./build";
import { IDEAL_A } from "./ideal-a";
import { IDEAL_B } from "./ideal-b";
import { IDEAL_C } from "./ideal-c";
import { IDEAL_D } from "./ideal-d";

/** Every authored ideal path, by case id. Server only: these hold the marking. */
export const IDEALS: Record<string, IdealSrc> = { ...IDEAL_A, ...IDEAL_B, ...IDEAL_C, ...IDEAL_D };
