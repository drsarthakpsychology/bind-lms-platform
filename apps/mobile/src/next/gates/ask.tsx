import * as React from "react";
import { Platform, View } from "react-native";

import { api, useSession } from "@/auth";
import { closeNoticeAsk, noticeAskStore } from "@/lib/notice-ask";
import { openPhoneSettings, usePermission } from "@/lib/permissions";
import { prefs } from "@/lib/storage";
import { Arrive, Button, Icon, Panel, Quiet, Stack, T, say, useLook, type IconName } from "@/next/kit";
import { enablePush } from "@/push";
import { Moment, White } from "./moment";

/* Our own words before the phone's own box: why, and what happens after a no. A no is always fine. */

const NEWS = {
  student: [
    { icon: "calendar", t: "Your OPD day moved", s: "With the new day and time" },
    { icon: "stamp", t: "Your case is accepted", s: "And how many are done" },
    { icon: "people", t: "Your session has started", s: "Scan the code to come in" },
  ],
  admin: [
    { icon: "leave", t: "A student asks for leave", s: "For which OPD or session" },
    { icon: "paper", t: "Case papers came in", s: "From whom, and for which day" },
    { icon: "late", t: "A student is running late", s: "And when they reach" },
  ],
} satisfies Record<string, { icon: IconName; t: string; s: string }[]>;

/** The page that asks for notices, with three notices as they would look. */
export function NoticesPage({ side, blocked, onYes, onNo }: { side: "student" | "admin"; blocked?: boolean; onYes: () => unknown; onNo: () => void }) {
  const { height, fit } = useLook();
  const news = NEWS[side].slice(0, height < 720 || fit !== "wide" ? 2 : 3);
  return (
    <Moment
      testID="ask-notices"
      title="Know it at once"
      lead={blocked ? `Notices are off for VIBHA. ${Platform.OS === "ios" ? "On the next page, press Notifications and switch them on." : "On the next page, switch Notifications on."}` : "VIBHA only writes when something changes for you."}
      art={
        <View style={{ gap: 8, marginTop: 4 }} accessible accessibilityLabel="For example, notices like these">
          <T v="small">For example</T>
          {news.map((n, i) => (
            <Arrive key={n.t} i={i + 2} from={36}>
              <White>
                <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                  <Icon name={n.icon} tone="word" />
                  <View style={{ flex: 1 }}>
                    <T v="bold">{n.t}</T>
                    <T v="small">{n.s}</T>
                  </View>
                </View>
              </White>
            </Arrive>
          ))}
        </View>
      }
      foot={
        <>
          <Button icon="bell" onPress={onYes} testID="ask-notices-yes">
            {blocked ? "Open the phone’s settings" : "Yes, tell me"}
          </Button>
          <Quiet onPress={onNo} testID="ask-notices-no">
            Not now
          </Quiet>
          <T v="small" center>
            Without them everything still waits for you under the bell.
          </T>
        </>
      }
    />
  );
}

/** Mounted once in the frame; opened by `askForNotices()` (src/lib/notice-ask.ts) after something useful. */
export const useNoticeAsk = (): boolean => noticeAskStore.use((s) => s.open);
export function NoticeAsk() {
  const role = useSession((s) => s.me?.role);
  const yes = async () => {
    const s = await enablePush();
    if (s === "granted") await api.put("/notifications/preferences", { push: true }).catch(() => undefined);
    closeNoticeAsk();
    say(s === "granted" ? "Notices are on" : s === "unavailable" ? "Notices do not work on this phone yet. They wait under the bell." : "Notices stay off. You can switch them on under This phone.");
  };
  return <NoticesPage side={role === "admin" || role === "view_admin" ? "admin" : "student"} onYes={yes} onNo={closeNoticeAsk} />;
}

const LOOK = {
  camera: { icon: "camera", title: "May VIBHA use the camera?", off: "The camera is off for VIBHA", name: "Camera" },
  microphone: { icon: "mic", title: "May VIBHA use the microphone?", off: "The microphone is off for VIBHA", name: "Microphone" },
} as const;
/** The panel before the camera's or the microphone's box. `other` is the way to do the same thing without it. */
export function AskPanel({ kind, open, why, ifNo, other, onYes, onClose }: { kind: "camera" | "microphone"; open: boolean; why: string; ifNo: string; other?: { word: string; icon?: IconName; run: () => void }; onYes: () => void; onClose: () => void }) {
  const p = usePermission(kind);
  const sent = React.useRef(false);
  const look = LOOK[kind];
  const blocked = p.state === "blocked";
  // Back from the phone's settings with it on: carry straight on.
  React.useEffect(() => {
    if (open && sent.current && p.state === "granted") {
      sent.current = false;
      onYes();
    }
  }, [open, p.state, onYes]);
  const go = async () => {
    if (blocked) {
      sent.current = true;
      openPhoneSettings();
      return;
    }
    const s = await p.ask();
    if (s === "granted") onYes();
  };
  return (
    <AskSheet open={open} icon={look.icon} title={blocked ? look.off : look.title} onClose={onClose} testID={`ask-${kind}`} why={blocked ? (Platform.OS === "ios" ? `On the next page, switch ${look.name} on.` : `On the next page press Permissions, then ${look.name}.`) : why} ifNo={ifNo} yes={blocked ? "Open the phone’s settings" : "Go on"} onYes={() => void go()} other={other} />
  );
}

export function AskSheet({ open, icon, title, why, ifNo, yes, onYes, other, onClose, testID }: { open: boolean; icon: IconName; title: string; why: string; ifNo: string; yes: string; onYes: () => void; other?: { word: string; icon?: IconName; run: () => void }; onClose: () => void; testID: string }) {
  const { c } = useLook();
  return (
    <Panel
      open={open}
      onClose={onClose}
      title={title}
      testID={testID}
      foot={
        <>
          <Button onPress={onYes} testID={`${testID}-yes`}>
            {yes}
          </Button>
          {other ? (
            <Quiet icon={other.icon} onPress={other.run} testID={`${testID}-other`}>
              {other.word}
            </Quiet>
          ) : (
            <Quiet onPress={onClose}>Not now</Quiet>
          )}
        </>
      }
    >
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
        <View style={{ width: 56, height: 56, borderRadius: 8, backgroundColor: c.blue, alignItems: "center", justifyContent: "center" }}>
          <Icon name={icon} size="large" colour="#ffffff" />
        </View>
        <Stack gap={6} style={{ flex: 1 }}>
          <T>{why}</T>
          <T tone="soft">{ifNo}</T>
        </Stack>
      </View>
    </Panel>
  );
}

const PHOTOS_KEY = "vibha.next.photos-told.v1";
/** Before the photos open for the first time: only the picture that is chosen leaves the phone. Then never again. */
export function usePhotosAsk(): { open: boolean; ask: (then: () => void) => void; sheet: React.ReactNode } {
  const [then, setThen] = React.useState<{ run: () => void } | null>(null);
  const ask = (run: () => void) => {
    void prefs.get(PHOTOS_KEY).then((t) => (t ? run() : setThen({ run })), () => run());
  };
  const go = () => {
    void prefs.set(PHOTOS_KEY, "1").catch(() => undefined);
    const run = then?.run;
    setThen(null);
    // The panel is gone before the phone's own page comes up: iPhone shows one at a time.
    setTimeout(() => run?.(), 320);
  };
  return { open: !!then, ask, sheet: <PhotosSheet open={!!then} onYes={go} onClose={() => setThen(null)} /> };
}
export function PhotosSheet({ open, onYes, onClose }: { open: boolean; onYes: () => void; onClose: () => void }) {
  return <AskSheet open={open} icon="photo" testID="ask-photos" title="Your photos open now" why="Choose one. VIBHA gets only that one and sees none of the others." ifNo="You can go back without choosing." yes="Open my photos" onYes={onYes} onClose={onClose} />;
}
