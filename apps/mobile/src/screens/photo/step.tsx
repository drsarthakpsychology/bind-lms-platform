import { usePathname } from "expo-router";
import { MessageCircle, QrCode } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type { Me } from "@/api/contract";
import { pushOnce } from "@/api/prefetch";
import { queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { Button, T } from "@/ds";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { prefs } from "@/lib/storage";
import { FirstSteps } from "@/screens/auth/first-steps";
import { Gate } from "@/screens/auth/gates";
import { space, useTheme } from "@/theme";
import { PhotoEditor } from "./editor";

const LATER_KEY = "vibha.photo.later.v1";
/** Today's date in India. */
export const indiaDay = (now = Date.now()) => new Date(now + 5.5 * 3600_000).toISOString().slice(0, 10);

/** Marking attendance and a timed exam: the photo always waits. */
const FREE = [/^\/clinic\/scan$/, /^\/prep\/mock\/(?!result(\/|$))[^/]+$/];
/** Work already on screen when the ask arrives: it waits until the student leaves. */
const WORK = [/^\/lecture\//, /^\/assignment\//, /^\/clinic\//, /^\/prep\//, /^\/study\//, /^\/interview/, /^\/lab\//, /^\/testing\//, /^\/casebook\//, /^\/case\//, /^\/game\//, /^\/doubts\/ask/];
export function photoWaits(path: string, askedOn: string | null): boolean {
  return FREE.some((r) => r.test(path)) || (path === askedOn && WORK.some((r) => r.test(path)));
}

/** Is the photo step on screen? (Nothing else is asked over it.) */
export function usePhotoStep(active: boolean, me: Me | null): { show: boolean; later: () => Promise<void> } {
  const path = usePathname();
  const ask = active ? (me?.photoAsk ?? null) : null;
  const [askedOn, setAskedOn] = React.useState<string | null>(null);
  const [had, setHad] = React.useState(ask);
  // `null` until this phone has been read: the step never flashes up for someone who carried on today.
  const [day, setDay] = React.useState<string | null>(null);
  if (ask !== had) {
    setHad(ask);
    setAskedOn(ask ? path : null);
  }
  React.useEffect(() => {
    void prefs.get(LATER_KEY).then((d) => setDay((now) => now ?? d ?? ""), () => setDay(""));
  }, []);
  const mine = me ? `${me.id}:${indiaDay()}` : "";
  const carriedOn = day === mine;
  // Carried on without internet: tell the server as soon as it answers, or it keeps asking.
  const tell = React.useCallback(async () => {
    await api.post("/me/photo/later", {});
    await session.refreshMe();
    void queryClient.invalidateQueries();
  }, []);
  React.useEffect(() => {
    if (ask && carriedOn) void tell().catch(() => undefined);
  }, [ask, carriedOn, tell]);
  const later = React.useCallback(async () => {
    setDay(mine);
    await prefs.set(LATER_KEY, mine).catch(() => undefined);
  }, [mine]);
  return { show: !!ask && day !== null && !carriedOn && !photoWaits(path, askedOn), later };
}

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
