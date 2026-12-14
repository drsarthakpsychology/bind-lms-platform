import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { go } from "@/api/prefetch";
import { useSession } from "@/auth";
import { Button, Sheet, T } from "@/ds";
import { space } from "@/theme";
import { useClinicToday } from "./api";
import { POPUP_WORDS, popupDue, roundQo } from "./rounds";

/**
 * "Fill your OPD preference": a sheet on Home for an invited student whose
 * round is open and who has not saved yet. At most once per app run (a fresh
 * start of the app shows it again until they save). It reads the today
 * answer's `prefDue`, which the server sends only to invited students while
 * answers are open, and the round answer when one is already in hand. An
 * older server sends no `prefDue`, so it never shows. Never over the sign-in
 * or PIN screens: only while the session is ready.
 *
 * Motion: the shared Sheet (springs.sheet, scrim from the same value, Reduce
 * Motion places it). Occasional, so a standard sheet entrance is right.
 */

let shownThisRun = false;
/** Tests only: a new app run. */
export function resetPrefPopupForTest() {
  shownThisRun = false;
}

export function PrefPopup() {
  const ready = useSession((s) => s.phase === "ready" && !s.gate);
  const today = useClinicToday(ready).data as (W.ClinicToday & W.ClinicTodayRoundFields) | undefined;
  const [claimed, setClaimed] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const due = today?.prefDue;
  // The round answer only when it is already in hand (never fetched for the popup).
  const round = useQuery({ ...roundQo.mine(), enabled: false }).data;
  // The time is taken once, when Home mounts, so rendering stays pure.
  const [now] = React.useState(() => Date.now());
  const still = ready && popupDue(due, round, now);
  // This run's one showing (state adjusted while rendering, not in an effect).
  if (still && !claimed && !shownThisRun) setClaimed(true);
  React.useEffect(() => {
    if (claimed) shownThisRun = true;
  }, [claimed]);
  // Saved somewhere else, closed, or signed out while it is up: it goes away by itself.
  const open = claimed && !dismissed && still;
  if (!due) return null;
  return (
    <Sheet open={open} onClose={() => setDismissed(true)} title={POPUP_WORDS.title} testID="pref-popup">
      <View style={{ gap: space[3] }}>
        <T tone="muted">{POPUP_WORDS.line}</T>
        <T v="small" testID="pref-popup-until">
          {POPUP_WORDS.until(due.closesAt)}
        </T>
        <Button
          label={POPUP_WORDS.fill}
          onPress={() => {
            setDismissed(true);
            go("/clinic/opd");
          }}
          testID="pref-popup-fill"
        />
        <Button kind="quiet" label={POPUP_WORDS.later} onPress={() => setDismissed(true)} testID="pref-popup-later" />
      </View>
    </Sheet>
  );
}
