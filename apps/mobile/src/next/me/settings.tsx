import * as React from "react";
import { PixelRatio } from "react-native";

import { useConfig, useMe, useSettings } from "@/api/queries";
import { outbox } from "@/api/outbox";
import { waitingWrites } from "@/api/queued";
import { session } from "@/auth";
import { biometricAvailable, biometricEnabled, biometricKind, setBiometricEnabled, unlockWithBiometric, type BiometricKind } from "@/auth/biometric";
import { BRAND } from "@/lib/brand";
import { config } from "@/lib/config";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { settingsStore, updateSettings } from "@/lib/settings";
import { sound } from "@/lib/sound";
import { can, useDeletion } from "@/next/api/me";
import { forgetPapers, unsentPapers } from "@/next/day/send";
import { ChangePin } from "@/next/gates/pin";
import { Card, Confirm, Group, Panel, Row, say, Screen, Segmented, T, Toggle, Under, useLook } from "@/next/kit";
import { font } from "@/next/kit/tokens";
import { chooseLook, lookChoice, scaleOf, TEXT, type TextChoice } from "@/next/settings/look-choice";
import { dayMonth } from "./words";

/** Each choice in its own size, also when the phone itself is set to large. */
const shownAt = (id: TextChoice): number => scaleOf(id) ?? Math.min(2, Math.max(1, PixelRatio.getFontScale()));
const THEMES = ["system", "light", "dark"] as const;
const WAY: Record<BiometricKind, string> = { fingerprint: "fingerprint", face: "face", other: "fingerprint or face" };

/** Settings: this phone first, because that is what people come to change; the account and the rules below. */
export function SettingsPage() {
  const l = useLook();
  const me = useMe().data;
  const q = useSettings();
  const cfg = useConfig().data;
  const s = settingsStore.use((x) => x);
  const mine = lookChoice.use((x) => x);
  const [pin, setPin] = React.useState(false);
  const [size, setSize] = React.useState(false);
  const [out, setOut] = React.useState(false);
  // Counted when Log out is pressed: papers that Kavya does not have yet would be gone with it.
  const [left, setLeft] = React.useState({ papers: 0, other: 0 });
  const askOut = async () => {
    setLeft({ papers: await unsentPapers().catch(() => 0), other: waitingWrites() + outbox.items().length });
    setOut(true);
  };
  const [bio, setBio] = React.useState<{ kind: BiometricKind; on: boolean } | null>(null);
  const asked = useDeletion().data?.askedOn;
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
  const toggleBio = async (on: boolean) => {
    if (!bio) return;
    // Asked once by the phone, so it is really this person.
    if (on && !(await unlockWithBiometric("Confirm it is you"))) return say("That was not confirmed, so it stays off.");
    await setBiometricEnabled(on);
    setBio({ ...bio, on });
  };
  const legal = q.data?.legal ?? cfg?.legal;
  const device = q.data?.device;
  const now = TEXT.find((x) => x.id === mine.text) ?? TEXT[0]!;
  return (
    <Screen title="Settings" back={me?.access?.lecturesOnly ? "/lo/me" : "/me"} onRefresh={() => q.refetch()} testID="settings">
      <Row icon="me" title="My details" sub="Photo, number, who sees it" to="/details" testID="settings-details" />
      {can.character && !me?.access?.lecturesOnly ? <Row icon="star" title="My character" sub="How others see you on the board" to="/character" testID="settings-character" /> : null}

      <Group title="Look">
        <Card gap={10}>
          <T v="bold">Day or night</T>
          <Segmented label="Day or night" items={["As the phone", "Day", "Night"]} on={THEMES.indexOf(s.theme)} onChange={(i) => updateSettings({ theme: THEMES[i] ?? "system" })} />
        </Card>
        <Row lead={<T style={{ fontFamily: font.title, fontSize: l.grow(14, 0.8), lineHeight: l.grow(18, 0.9), width: l.grow(16, 0.5) }}>A</T>} title="Text size" sub={now.word} onPress={() => setSize(true)} testID="settings-text" />
        <Under title="More about look and sound" sub="Movement, colours, vibration, sounds" testID="settings-feel">
          <Row icon="late" title="Less movement" sub="Things fade instead of moving" end={<Toggle on={mine.calm} onChange={(calm) => chooseLook({ calm })} label="Less movement" />} />
          <Row icon="eye" title="Colour blind colours" sub="Right is blue, wrong is orange" end={<Toggle on={s.colourBlind} onChange={(colourBlind) => updateSettings({ colourBlind })} label="Colour blind colours" />} />
          <Row
            icon="device"
            title="Vibration"
           
            end={
              <Toggle
                on={s.haptics}
                onChange={(haptics) => {
                  updateSettings({ haptics });
                  haptic.tap();
                }}
                label="Vibration"
                testID="settings-haptics"
              />
            }
          />
          <Row
            icon="sound"
            title="Sounds"
            sub="Small ones, when something works"
            end={
              <Toggle
                on={s.sounds}
                onChange={(sounds) => {
                  updateSettings({ sounds });
                  if (sounds) sound.success();
                }}
                label="Sounds"
              />
            }
          />
          <Row icon="brain" title="Soch" sub="The little brain that keeps you company" end={<Toggle on={s.soch} onChange={(soch) => updateSettings({ soch })} label="Soch" />} />
          <Row icon="photo" title="Funny stickers" sub="After some answers" end={<Toggle on={s.reactions} onChange={(reactions) => updateSettings({ reactions })} label="Funny stickers" />} />
        </Under>
      </Group>

      <Group title="This phone">
        <Row icon="bell" title="Notices" sub={q.data ? (q.data.notifications.push ? "On, with sound" : "Off on this phone") : "What reaches you"} to="/notification-settings" testID="settings-notices" />
        <Row icon="lock" title="Change the PIN" onPress={() => setPin(true)} testID="settings-pin" />
        {bio ? <Row icon="key" title={`Open with your ${WAY[bio.kind]}`} sub="The PIN still works" end={<Toggle on={bio.on} onChange={(on) => void toggleBio(on)} label={`Open with your ${WAY[bio.kind]}`} />} /> : null}
        {device?.current ? <Row icon="device" title={device.current.name} sub={[device.enforced ? "VIBHA works on one phone at a time." : null, device.limit !== null ? `${device.changesUsed} of ${device.limit} changes used this month.` : null].filter(Boolean).join(" ") || "You are signed in here"} /> : null}
      </Group>

      <Group title="Rules">
        <Row icon="lock" title="Privacy" sub="What VIBHA keeps, and who sees it" onPress={() => void openLink(legal?.privacyUrl ?? BRAND.privacyUrl)} testID="settings-privacy" />
        <Row icon="paper" title="Terms" onPress={() => void openLink(legal?.termsUrl ?? `${config.site}/policies/terms`)} testID="settings-terms" />
        <Row icon="trash" title={asked ? "You asked to delete your account" : "Delete my account"} sub={asked ? `On ${dayMonth(asked)}.${can.deletionBack ? " You can take it back" : " Kavya looks at it within 7 days"}` : undefined} to="/delete-account" testID="settings-delete" />
      </Group>
      <Row icon="leave" title="Log out" onPress={() => void askOut()} testID="settings-out" />
      <T v="small" center>{`VIBHA ${config.appVersion}`}</T>

      <Panel open={size} onClose={() => setSize(false)} title="Text size">
        <Card>
          <T v="read">She slept four hours, and she still came on time.</T>
        </Card>
        {TEXT.map((x) => (
          <Row key={x.id} title={<T style={{ fontFamily: font.bold, fontSize: 16 * shownAt(x.id), lineHeight: 20 * shownAt(x.id) }}>{x.word}</T>} picked={x.id === now.id} onPress={() => chooseLook({ text: x.id })} label={x.word} testID={`size-${x.id}`} />
        ))}
      </Panel>
      {pin ? <ChangePin onClose={() => setPin(false)} /> : null}
      <Confirm
        open={out}
        onClose={() => setOut(false)}
        title={left.papers ? "Your papers are not sent yet" : "Log out?"}
        yes={left.papers ? "Log out and lose them" : "Log out"}
        no={left.papers ? "Stay and send them" : "Stay"}
        tone={left.papers ? "problem" : undefined}
        onYes={() => {
          forgetPapers();
          return session.signOut();
        }}
      >
        {left.papers
          ? `${left.papers === 1 ? "1 PDF is" : `${left.papers} PDFs are`} still only on this phone. Kavya does not have ${left.papers === 1 ? "it" : "them"}. If you log out now, VIBHA forgets ${left.papers === 1 ? "it" : "them"}.`
          : left.other
            ? "Something you did still waits for internet. If you log out now it may never arrive. You need your email and password to come back."
            : "You need your email and password to come back. Your work is kept."}
      </Confirm>
    </Screen>
  );
}
