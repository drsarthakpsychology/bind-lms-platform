import { MessageCircle, QrCode } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Me } from "@/api/contract";
import { pushOnce } from "@/api/prefetch";
import { queryClient } from "@/api/queries";
import { session } from "@/auth";
import { Button, T } from "@/ds";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { FirstSteps } from "@/screens/auth/first-steps";
import { Gate } from "@/screens/auth/gates";
import { space, useTheme } from "@/theme";
import { PhotoEditor } from "./editor";

export { indiaDay, photoWaits, usePhotoStep } from "@/lib/first-steps";

/** The photo step: over the app until the photo is in. Sign out, help and scanning in always work. */
export function PhotoStep({ me, onLater }: { me: Me; onLater: () => Promise<void> }) {
  const c = useTheme();
  const [failed, setFailed] = React.useState(false);
  const again = me.photoAsk === "clearer";
  return (
    <Gate
      testID="photo-step"
      title={again ? "We need a clearer photo" : "Add your photo"}
      lead={again ? "Your last one was hard to make out" : "You only do this once"}
      footer={
        <>
          {failed ? <Button kind="quiet" label="Carry on for today" onPress={() => onLater()} testID="photo-later" /> : null}
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: space[3] }}>
            <Button kind="text" label="Mark attendance" icon={<QrCode size={18} color={c.link} />} onPress={() => pushOnce("/clinic/scan")} testID="photo-scan" />
            <Button kind="text" label="Get help" icon={<MessageCircle size={18} color={c.link} />} onPress={() => void openLink(BRAND.whatsapp)} testID="photo-help" />
            <Button kind="text" label="Sign out" onPress={() => void session.signOut()} testID="photo-sign-out" />
          </View>
        </>
      }
    >
      <View style={{ gap: space[5] }}>
        {again ? null : <FirstSteps now={2} opd={me.scope !== "lectures_only"} />}
        <T>So your teachers and your OPD team know who you are. Nobody else can see it.</T>
        <PhotoEditor
          userId={me.id}
          onFailed={() => setFailed(true)}
          onSaved={() => {
            // Off at once; the server's own answer follows.
            session.store.set({ me: { ...me, photoAsk: null } });
            void session.refreshMe().then(() => queryClient.invalidateQueries());
          }}
        />
        {failed ? (
          <T v="small" tone="muted" center>
            Still not working? Carry on now and add it tomorrow.
          </T>
        ) : null}
      </View>
    </Gate>
  );
}
