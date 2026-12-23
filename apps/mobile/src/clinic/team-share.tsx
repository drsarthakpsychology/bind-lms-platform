import * as React from "react";
import { View } from "react-native";

import { Chips, T } from "@/ds";
import { space } from "@/theme";
import { teamPageCalls, useTeamAction, useTeamPage } from "./team-page";

export const SHARE_QUESTION = "Show my number to my team?";

/** The one question about my number: Yes or No, changeable any time. */
export function ShareNumber({ share, hasNumber }: { share: boolean | null; hasNumber: boolean }) {
  const { busy, run } = useTeamAction();
  // The choice shows at once; it goes back to the saved one if the server did not take it.
  const [picked, setPicked] = React.useState<boolean | null>(null);
  const shown = picked ?? share;
  return (
    <View style={{ gap: space[2] }} testID="team-share">
      <T v="bodyStrong">{SHARE_QUESTION}</T>
      <Chips<string>
        label={SHARE_QUESTION}
        options={[
          { id: "yes", name: "Yes" },
          { id: "no", name: "No" },
        ]}
        value={shown === null ? "" : shown ? "yes" : "no"}
        onChange={(v) => {
          if (busy) return;
          setPicked(v === "yes");
          void run(() => teamPageCalls.share(v === "yes"), "Saved").then(() => setPicked(null));
        }}
      />
      {share && !hasNumber ? (
        <T v="small" tone="muted">
          We do not have your number yet, so your team cannot see one.
        </T>
      ) : null}
    </View>
  );
}

/** Settings: the same question. Nothing for someone with no batch, or on an older server. */
export function TeamNumberSetting() {
  const d = useTeamPage().data;
  if (!d?.updatesReady || !d.cohortId) return null;
  return <ShareNumber share={d.share} hasNumber={d.hasNumber} />;
}
