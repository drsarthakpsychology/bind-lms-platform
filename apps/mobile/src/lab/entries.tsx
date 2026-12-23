import { BookOpenText, ClipboardCheck, FlaskConical, Wind } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { ApiFailure } from "@/api/errors";
import { Label } from "@/ds";
import { useLabHome } from "./data";
import { space } from "@/theme";
import { EntryCard } from "./shell";

/**
 * Drop-in entry cards for the screens in this area: a stone that grows into
 * its screen, with no props needed.
 *
 *   <LabShelf />         Learn tab: Casebook and Lab, side by side
 *   <WellbeingExtras />  Me tab: Calm and the self-checks
 */
const LAB_CLOSED = new Set(["feature_locked", "feature_off", "access_block", "forbidden", "scope", "not_found"]);

export function LabShelf() {
  // Reading the Lab here also gets it ready before it is opened. When the website has the Lab
  // switched off (or closed for this account), the shelf is left out.
  const lab = useLabHome();
  if (lab.error instanceof ApiFailure && LAB_CLOSED.has(lab.error.code)) return null;
  return (
    <View testID="lab-shelf" style={{ flexDirection: "row", gap: space[3] }}>
      <EntryCard tall testID="entry-casebook" icon={BookOpenText} area="learn" title="Casebook" meta="Read and reason" href="/casebook" />
      <EntryCard tall testID="entry-lab" icon={FlaskConical} area="learn" title="Psychology Lab" meta="Run it on yourself" href="/lab" />
    </View>
  );
}

/** Calm and the self-checks, side by side. */
export function WellbeingExtras() {
  return (
    <View testID="wellbeing-extras" style={{ gap: space[3] }}>
      <Label>Look after yourself</Label>
      <View style={{ flexDirection: "row", gap: space[3] }}>
        <EntryCard tall testID="entry-calm" icon={Wind} area="me" title="Calm" meta="Breathe, ground" href="/calm" />
        <EntryCard tall testID="entry-selfcheck" icon={ClipboardCheck} area="me" title="Self-checks" meta="Short, scored on your phone" href="/selfcheck" />
      </View>
    </View>
  );
}
