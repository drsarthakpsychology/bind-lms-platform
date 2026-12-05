import { CASEBOOK } from "@/content/casebook";
import type { CaseSummary } from "./types";

/**
 * What the Casebook screens show about a game (see CaseSummary). The games
 * themselves, questions and answers, stay on the server, so the browser never
 * downloads the whole Casebook just to draw a list. Import this from server
 * code only.
 */
export function caseSummaries(moduleTitles: Record<string, string> = {}): CaseSummary[] {
  return CASEBOOK.map((c) => ({
    id: c.id,
    title: c.title,
    hook: c.hook,
    module: c.module,
    level: c.level,
    format: c.format,
    search: `${c.title} ${c.hook} ${c.objective} ${moduleTitles[c.module] ?? ""}`.toLowerCase(),
  }));
}
