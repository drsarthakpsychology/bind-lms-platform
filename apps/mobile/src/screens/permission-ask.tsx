import { Bell, Camera, Mic } from "lucide-react-native";
import * as React from "react";
import { Platform, View } from "react-native";

import { Button, IconDot, Sheet, T } from "@/ds";
import { openPhoneSettings, usePermission, type PermKind } from "@/lib/permissions";
import { space } from "@/theme";

const LOOK = {
  camera: { icon: Camera, name: "Camera", title: "Use the camera?" },
  microphone: { icon: Mic, name: "Microphone", title: "Use the microphone?" },
  notifications: { icon: Bell, name: "Notifications", title: "Get notices on this phone?" },
} as const;

/**
 * One short sheet before the phone's own question: why, and what happens
 * after a no. When the phone will not ask again it opens the phone's settings
 * instead (and closes by itself once the student comes back with it on). There
 * is always another way.
 */
export function PermissionAsk({ kind, open, onClose, onAllowed, why, ifNo, other, ask }: { kind: PermKind; open: boolean; onClose: () => void; onAllowed: () => void; /** One line: what it is for. */ why: string; /** One line: what happens after a no. */ ifNo: string; /** The other way to do the same thing. */ other?: { label: string; onPress: () => void }; /** Instead of the plain question (notifications also give the phone's address to the server). Answers whether it is on. */ ask?: () => Promise<boolean> }) {
  const p = usePermission(kind);
  const [busy, setBusy] = React.useState(false);
  const sent = React.useRef(false);
  const look = LOOK[kind];
  const blocked = p.state === "blocked";
  // Back from the phone's settings with it on: carry straight on.
  React.useEffect(() => {
    if (open && sent.current && p.state === "granted") {
      sent.current = false;
      onAllowed();
    }
  }, [open, p.state, onAllowed]);
  const go = async () => {
    if (blocked) {
      sent.current = true;
      return openPhoneSettings();
    }
    setBusy(true);
    const on = ask ? await ask().catch(() => false) : (await p.ask()) === "granted";
    setBusy(false);
    p.refresh();
    if (on) onAllowed();
    else if (!ask && !other) onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={blocked ? `${look.name} is off for this app` : look.title} testID={`ask-${kind}`}>
      <View style={{ gap: space[4] }}>
        <View style={{ flexDirection: "row", gap: space[3], alignItems: "flex-start" }}>
          <IconDot icon={look.icon} size={44} />
          <View style={{ flex: 1, gap: space[1] }} accessibilityLiveRegion="polite">
            <T>{blocked ? Platform.OS === "ios" ? `On the next page, turn on ${look.name}.` : `In the phone's settings, open Permissions and turn on ${look.name}.` : why}</T>
            <T v="small" tone="muted">
              {ifNo}
            </T>
          </View>
        </View>
        <Button label={blocked ? "Open phone settings" : "Continue"} busy={busy} onPress={() => go()} testID={`ask-${kind}-go`} />
        {other ? <Button kind="quiet" label={other.label} disabled={busy} onPress={other.onPress} testID={`ask-${kind}-other`} /> : null}
        <Button kind="text" full label="Not now" disabled={busy} onPress={onClose} testID={`ask-${kind}-no`} />
      </View>
    </Sheet>
  );
}
