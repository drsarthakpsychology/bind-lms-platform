import type { FigureDef } from "../types";
import { CLASSICS } from "./classics";
import { CLINICAL } from "./clinical";
import { COURSE } from "./course";
import { CURVES } from "./curves";
import { EEG } from "./eeg";
import { METHODS } from "./methods";
import { PHARM } from "./pharm";
import { PHARM2 } from "./pharm2";
import { STUDIES } from "./studies";
import { THERAPY } from "./therapy";
import { CORE_FIELD_CHARTS } from "./core-fields";

/** Clinical and psychology charts and schematics. Add files and spread them in. */
export const CHARTS: FigureDef[] = [...PHARM, ...PHARM2, ...EEG, ...CURVES, ...STUDIES, ...CLASSICS, ...COURSE, ...THERAPY, ...CLINICAL, ...METHODS, ...CORE_FIELD_CHARTS];
