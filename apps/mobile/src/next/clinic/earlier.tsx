import * as React from "react";
import { View } from "react-native";

import { dateLabel, indiaDayOf } from "@/clinic/logic";
import { Link, T } from "@/next/kit";

export type Earlier = { at: string; decision: "accepted" | "sent_back" | "not_accepted" | "taken_back" | "asked_again" | "redo" | "rejected" | "reopened" | "returned"; reason?: string | null; /** The same words, as a task calls them. */ note?: string | null; caseNos?: number[] };
const WORD: Record<Earlier["decision"], string> = { accepted: "Accepted", sent_back: "Sent back", not_accepted: "Not accepted", taken_back: "Decision taken back", asked_again: "New files asked for", redo: "Do it again", rejected: "Not accepted", reopened: "Opened again", returned: "Returned with feedback" };

/** What was decided before, folded: the day, the decision and the reason. Draws nothing when there is nothing earlier. */
export function EarlierDecisions({ list, testID = "earlier" }: { list?: readonly Earlier[]; testID?: string }) {
  const [open, setOpen] = React.useState(false);
  if (!list?.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <Link onPress={() => setOpen(!open)} testID={testID}>
        {open ? "Hide earlier decisions" : list.length === 1 ? "One earlier decision" : `${list.length} earlier decisions`}
      </Link>
      {open
        ? list.map((d, i) => (
            <View key={`${d.at}-${i}`} style={{ gap: 2 }}>
              <T v="small">{[dateLabel(indiaDayOf(d.at), true), WORD[d.decision], d.caseNos?.length ? `case ${d.caseNos.join(", ")}` : null].filter(Boolean).join(", ")}</T>
              {(d.reason ?? d.note) ? <T>{(d.reason ?? d.note)!}</T> : null}
            </View>
          ))
        : null}
    </View>
  );
}
