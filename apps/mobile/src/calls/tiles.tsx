import { MessageSquareWarning, PhoneCall } from "lucide-react-native";
import * as React from "react";

import { go } from "@/api/prefetch";
import { todayIST } from "@/clinic/logic";
import { Block, BlockGrid } from "@/ds";
import { useMyCalls } from "./api";
import { HELP_WORDS, whenWords } from "./words";

/** Today's two ways to reach us: book a call (or when mine is), and report a problem. Nothing until calls are switched on. */
export function HelpTiles() {
  const d = useMyCalls().data;
  if (!d?.ready) return null;
  return (
    <BlockGrid testID="home-help">
      {d.open || d.next ? <Block icon={PhoneCall} label={d.next ? "Your call" : HELP_WORDS.book} title={d.next ? whenWords(d.next.startsAt, todayIST()) : HELP_WORDS.bookMeta} onPress={() => go(d.next ? "/calls" : "/calls?open=call")} testID="tile-call" /> : null}
      <Block wide={!d.open && !d.next} icon={MessageSquareWarning} label={HELP_WORDS.problem} title={HELP_WORDS.problemMeta} onPress={() => go("/calls?open=problem")} testID="tile-problem" />
    </BlockGrid>
  );
}
