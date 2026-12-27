import * as Notifications from "expo-notifications";
import * as React from "react";
import { Platform, View } from "react-native";

import { opsCalls, useMyDevices } from "@/admin/ops";
import type { MyDeviceLine } from "@/admin/contract";
import { messageOf } from "@/api/errors";
import { useSession } from "@/auth";
import { biometricAvailable, biometricEnabled, biometricKind, setBiometricEnabled, unlockWithBiometric, type BiometricKind } from "@/auth/biometric";
import { config } from "@/lib/config";
import { haptic } from "@/lib/haptics";
import { openPhoneSettings, usePermission } from "@/lib/permissions";
import { settingsStore, updateSettings } from "@/lib/settings";
import { sound } from "@/lib/sound";
import { ChangePin } from "@/next/gates/pin";
import { Card, Confirm, Group, Link, Load, Notice, Press, Quiet, Row, say, Screen, Segmented, T, Toggle, changed, useLook } from "@/next/kit";
import { enablePush, usePushProblem } from "@/push";
import { chooseLook, lookChoice, TEXT, type TextChoice } from "./look-choice";
import { LogOut } from "./more";

const THEMES = ["system", "light", "dark"] as const;

/** This phone: how it looks, how it opens, what reaches it, and where else he is signed in. Works without internet, except notices and the other devices. */
export function ThisPhone() {
  const role = useSession((s) => s.me?.role);
  const admin = role === "admin" || role === "view_admin";
  const s = settingsStore.use((x) => x);
  const mine = lookChoice.use((x) => x);
  const [pin, setPin] = React.useState(false);
  const [out, setOut] = React.useState(false);
  const phone = Platform.OS === "ios" ? "iPhone" : "phone";
  return (
    <Screen title={`This ${phone}`} back={admin ? "/admin/more" : "/me"} testID="page-phone">
      <Group title="How it looks">
        <Segmented items={["Phone", "Day", "Night"]} on={THEMES.indexOf(s.theme)} onChange={(i) => updateSettings({ theme: THEMES[i]! })} label="Day or night" testID="look-theme" />
        {s.theme === "system" ? <T v="small">Day or night, as your phone has it.</T> : null}
        <TextSize on={mine.text} />
        <Card pad={false} gap={0}>
          <Row flat title="Less movement" sub="Pages fade instead of sliding" end={<Toggle on={mine.calm} onChange={(calm) => chooseLook({ calm })} label="Less movement" testID="look-calm" />} />
          <Row flat title="Colour blind colours" sub="Right is blue, wrong is orange" end={<Toggle on={s.colourBlind} onChange={(colourBlind) => updateSettings({ colourBlind })} label="Colour blind colours" testID="look-colour" />} />
        </Card>
      </Group>

      <Group title="How it opens">
        <Card pad={false} gap={0}>
          <Row flat icon="lock" title="Change my PIN" sub="Asked at every start, and after 5 minutes away" onPress={() => setPin(true)} testID="change-pin" />
          <Fingerprint />
        </Card>
      </Group>

      <Notices admin={admin} />

      <Group title="Touch and sound">
        <Card pad={false} gap={0}>
          <Row flat title="Vibration" sub="A small touch when something worked" end={<Toggle on={s.haptics} onChange={(haptics) => (updateSettings({ haptics }), haptics && haptic.success())} label="Vibration" testID="feel-vibration" />} />
          <Row flat title="Small sounds" sub="Quiet at the clinic and in lectures" end={<Toggle on={s.sounds} onChange={(sounds) => (updateSettings({ sounds }), sounds && sound.success())} label="Small sounds" testID="feel-sounds" />} />
        </Card>
      </Group>

      {admin ? <Devices /> : null}

      <Quiet icon="leave" onPress={() => setOut(true)} testID="phone-logout">
        Log out
      </Quiet>
      <T v="small" center>{`VIBHA ${config.appVersion}, build ${config.appBuild}`}</T>
      {pin ? <ChangePin onClose={() => setPin(false)} /> : null}
      <LogOut open={out} onClose={() => setOut(false)} />
    </Screen>
  );
}

/** Four sizes of the same two letters. The whole page grows as you press: the page itself is the sample. */
function TextSize({ on }: { on: TextChoice }) {
  const l = useLook();
  const { c } = l;
  return (
    <Card gap={10}>
      <T v="bold">{`Text size: ${TEXT.find((t) => t.id === on)!.word.toLowerCase()}`}</T>
      <View style={{ flexDirection: "row", gap: 6, alignItems: "stretch" }} accessibilityRole="radiogroup" accessibilityLabel="Text size">
        {TEXT.map((t, i) => {
          const is = t.id === on;
          const size = [17, 22, 27, 32][i]!;
          return (
            <Press key={t.id} role="radio" label={t.word} state={{ checked: is }} onPress={() => (haptic.select(), chooseLook({ text: t.id }))} testID={`text-${t.id}`} style={{ flex: 1, minWidth: 0, minHeight: 60, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: is ? c.blue : c.rest }}>
              <T v="h2" style={{ fontSize: size, lineHeight: size * 1.1, color: is ? "#ffffff" : c.ink }}>
                Aa
              </T>
            </Press>
          );
        })}
      </View>
    </Card>
  );
}

const BIO: Record<BiometricKind, string> = { fingerprint: "Open with my fingerprint", face: "Open with my face", other: "Open with fingerprint or face" };
function Fingerprint() {
  const [bio, setBio] = React.useState<{ kind: BiometricKind; on: boolean } | null>(null);
  React.useEffect(() => {
    let live = true;
    void (async () => {
      if (!(await biometricAvailable())) return;
      const [kind, on] = await Promise.all([biometricKind(), biometricEnabled()]);
      if (live) setBio({ kind, on });
    })();
    return () => {
      live = false;
    };
  }, []);
  // The build with invented people shows the row too, so Kavya can judge it.
  const shown = bio ?? (config.apiMode === "mock" && Platform.OS === "web" ? { kind: "fingerprint" as const, on: true } : null);
  if (!shown) return null;
  const turn = async (on: boolean) => {
    if (!bio) return;
    // Switching it on asks the phone once, so it is really this person.
    if (on && !(await unlockWithBiometric("Is it you?"))) {
      say("Not confirmed, so it stays off");
      return;
    }
    await setBiometricEnabled(on);
    setBio({ ...bio, on });
  };
  return <Row flat icon="key" title={BIO[shown.kind]} sub="The PIN works too" end={<Toggle on={shown.on} onChange={(v) => void turn(v)} label={BIO[shown.kind]} testID="bio" />} />;
}

/** Every notice is on and has a sound (his decision), so there is one state and one test, not five switches. */
function Notices({ admin }: { admin: boolean }) {
  const p = usePermission("notifications");
  const problem = usePushProblem();
  const sample = config.apiMode === "mock" && Platform.OS === "web";
  const on = sample || (p.state === "granted" && !problem);
  const blocked = p.state === "blocked";
  const test = async () => {
    if (sample) return say("On a phone you hear it now");
    try {
      await Notifications.scheduleNotificationAsync({ content: { title: "This is how VIBHA sounds", body: "Everything works.", sound: true }, trigger: Platform.OS === "android" ? { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 1, channelId: "messages" } : null });
    } catch {
      say("The test did not work on this phone");
    }
  };
  return (
    <Group title="Notices">
      {on ? (
        <Card pad={false} gap={0}>
          <Row flat icon="bell" title="On, with sound" sub={admin ? "Everything reaches you, at any hour" : "Only what changes for you"} />
          <Row flat icon="play" title="Play a test sound" onPress={() => void test()} testID="notice-test" />
        </Card>
      ) : blocked ? (
        <Notice tone="careful" word="Open settings" onPress={openPhoneSettings} testID="notice-blocked">
          This phone blocks notices from VIBHA
        </Notice>
      ) : p.state === "unavailable" || problem ? (
        <T tone="soft">Notices do not work on this phone yet. They wait for you under the bell.</T>
      ) : (
        <Quiet icon="bell" onPress={() => void enablePush().then((s) => (p.refresh(), say(s === "granted" ? "Notices are on" : "Notices stay off")))} testID="notice-on">
          Switch notices on
        </Quiet>
      )}
    </Group>
  );
}

function Devices() {
  const q = useMyDevices();
  const [ask, setAsk] = React.useState<MyDeviceLine | "all" | null>(null);
  const go = async () => {
    if (!ask) return false;
    try {
      if (ask === "all") await opsCalls.signOutOthers();
      else await opsCalls.signOutDevice({ kind: ask.kind, id: ask.id });
      say(ask === "all" ? "Signed out everywhere else" : `${ask.name} is signed out`);
      changed("settings.change");
      return true;
    } catch (e) {
      say(messageOf(e));
      return false;
    }
  };
  return (
    <Group title="Also signed in as you">
      <Load q={q} what="your devices" n={2}>
        {(d) => {
          const others = d.lines.filter((l) => !l.current);
          return others.length ? (
            <>
              <Card pad={false} gap={0}>
                {others.map((l) => (
                  <Row key={`${l.kind}${l.id}`} flat icon={l.kind === "phone" ? "device" : "link"} title={l.name} sub={l.detail} end={<Link onPress={() => setAsk(l)} label={`Sign out ${l.name}`} testID={`device-out-${l.id}`}>Sign out</Link>} />
                ))}
              </Card>
              {others.length > 1 ? (
                <Quiet icon="lock" onPress={() => setAsk("all")} testID="devices-all">
                  Sign out all others
                </Quiet>
              ) : null}
            </>
          ) : (
            <T tone="soft">{d.browsersReady || d.phonesReady ? "Nobody else is signed in as you." : "This list is not ready yet."}</T>
          );
        }}
      </Load>
      <Confirm open={!!ask} onClose={() => setAsk(null)} title={ask === "all" ? "Sign out all others?" : `Sign out ${ask?.name ?? ""}?`} yes="Sign out" tone="problem" onYes={go}>
        {ask === "all" ? "Each of them needs the password to come back. This phone stays." : "It needs the password to come back."}
      </Confirm>
    </Group>
  );
}
