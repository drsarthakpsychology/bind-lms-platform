import type { ClinicPaperDecision } from "@/lib/app-api/contract";
import { dayShort } from "./format";

type Decision = ClinicPaperDecision["decision"] | "redo" | "rejected" | "returned" | "reopened";
const WORD: Record<Decision, string> = { redo: "Do it again", rejected: "Not accepted", returned: "Returned with feedback", reopened: "Opened again", accepted: "Accepted", sent_back: "Sent back", not_accepted: "Not accepted", taken_back: "Decision taken back", asked_again: "New files asked for" };
/** The day in India, whatever the clock of this device says. */
const day = (at: string) => dayShort(new Date(Date.parse(at) + 5.5 * 3_600_000).toISOString().slice(0, 10));

/** What was decided before, folded: the day, the decision and the reason. Nothing when there is nothing earlier. */
export function EarlierDecisions({ list }: { list?: readonly { at: string; decision: Decision; reason?: string | null; /** The same words, as a lecture task calls them. */ note?: string | null; caseNos?: number[] }[] }) {
  if (!list?.length) return null;
  return (
    <details className="min-w-0">
      <summary className="inline-flex min-h-11 cursor-pointer items-center type-small font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Earlier decisions ({list.length})</summary>
      <ul className="flex min-w-0 flex-col gap-2 pb-2">
        {list.map((d, i) => (
          <li key={`${d.at}-${i}`} className="type-small [overflow-wrap:anywhere]">
            <span className="font-semibold">{`${day(d.at)}: ${WORD[d.decision]}`}</span>
            {d.caseNos?.length ? `, case ${d.caseNos.join(", ")}` : ""}
            {(d.reason ?? d.note) ? <span className="block whitespace-pre-line text-muted-foreground">{d.reason ?? d.note}</span> : null}
          </li>
        ))}
      </ul>
    </details>
  );
}
