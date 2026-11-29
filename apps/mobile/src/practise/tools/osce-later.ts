import * as React from "react";

import { osceDebriefPart } from "../api";
import { osceLaterSteps, type Def, type Key } from "./engine";

/**
 * The after-station steps of a split OSCE station (role brief, cues, a strong
 * performance). Fetched once, when the student reaches self-assessment
 * (`reached`), as the website does. A failed fetch keeps only what the
 * station already had, so the case can still finish. Other cases: none.
 */
export function useOsceLater(def: Def, reached: boolean): { steps: Key[]; pending: boolean; ready: () => Promise<Key[]> } {
  const [steps, setSteps] = React.useState<Key[] | null>(def.debriefLater ? null : []);
  const job = React.useRef<Promise<Key[]> | null>(null);
  const ready = React.useCallback(() => {
    if (!job.current) {
      const s = def.debriefLater;
      job.current = (s ? osceDebriefPart(s.id).catch(() => null) : Promise.resolve(null)).then((part) => {
        const k = osceLaterSteps(def, part);
        setSteps(k);
        return k;
      });
    }
    return job.current;
  }, [def]);
  React.useEffect(() => {
    if (reached && def.debriefLater) void ready();
  }, [reached, def, ready]);
  return { steps: steps ?? [], pending: steps === null, ready };
}
