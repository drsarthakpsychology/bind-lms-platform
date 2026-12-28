import { Redirect, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Me } from "@/api/contract";
import { useSession } from "@/auth";
import { EMPTY_DETAILS } from "@/details/fields";
import { Above, Card, Group, Press, Row, Screen, T, useBack, useLook } from "@/next/kit";
import { AskSheet, NoticesPage, PhotosSheet } from "./ask";
import { ClosedPage } from "./closed";
import { Form } from "./details";
import { FingerprintOffer } from "./fingerprint";
import { Forgot } from "./forgot";
import { NumberStep } from "./number";
import { PhotoStep } from "./photo";
import { ChangePin, Lock, SetPin } from "./pin";
import { BadLink, ChoosePassword } from "./setup";
import { Ended, SignIn } from "./sign-in";
import { NoInternet, OtherPhone, PausedGate, UpdateGate } from "./stops";
import { Welcome } from "./welcome";

/**
 * Only in the build with invented people: every page before the app and over it, one by one, so Kavya can see and
 * approve each without breaking anything. `/gates?show=lock` opens one directly, `&bare=1` without the way back.
 */
const FILLED = { ...EMPTY_DETAILS, full_name: "Ananya Rao", phone: "+919800000000", state: "Gujarat", city: "Ahmedabad", qualification: "Bachelor's degree", institution: "Gujarat University", occupation: "Student" };
const CLOSED = { since: new Date().toISOString(), message: "We are repairing the app. Your work is safe.", backAt: new Date(Date.now() + 2 * 3600_000).toISOString() };

type One = { id: string; title: string; sub: string; page: (close: () => void, me: Me) => React.ReactNode };
const LIST: { title: string; items: One[] }[] = [
  {
    title: "Coming in",
    items: [
      { id: "welcome", title: "Welcome", sub: "The very first page", page: () => <Welcome /> },
      { id: "sign-in", title: "Sign in", sub: "Once, with email and password", page: () => <SignIn /> },
      { id: "forgot", title: "Forgot the password", sub: "Three steps", page: () => <Forgot /> },
      { id: "setup", title: "Choose your password", sub: "From the link in the first email", page: () => <ChoosePassword token="sample" email="ananya.rao@example.com" /> },
      { id: "setup-old", title: "The link is too old", sub: "", page: () => <BadLink why="expired" /> },
      { id: "setup-used", title: "The link was used", sub: "", page: () => <BadLink why="used" /> },
    ],
  },
  {
    title: "The first day",
    items: [
      { id: "details", title: "Missing details", sub: "Four small steps", page: (_c, me) => <Form me={me} start={EMPTY_DETAILS} /> },
      { id: "details-check", title: "Missing details, the last look", sub: "", page: (_c, me) => <Form me={me} start={FILLED} at={3} /> },
      { id: "number", title: "Your number, and who sees it", sub: "Once, for everybody", page: (_c, me) => <NumberStep me={{ ...me, numberAsk: { why: "told", hidden: false } }} /> },
      { id: "number-missing", title: "No number yet", sub: "", page: (_c, me) => <NumberStep me={{ ...me, mobileNumber: null, numberAsk: { why: "missing", hidden: false } }} /> },
      { id: "photo", title: "Your photo", sub: "", page: (c, me) => <PhotoStep me={{ ...me, photoAsk: "first" }} onLater={async () => c()} /> },
      { id: "photo-again", title: "A clearer photo, please", sub: "When you asked for a better one", page: (c, me) => <PhotoStep me={{ ...me, photoAsk: "clearer" }} onLater={async () => c()} /> },
      { id: "set-pin", title: "Choose a PIN", sub: "", page: () => <SetPin /> },
      { id: "fingerprint", title: "Open with your fingerprint?", sub: "Once, right after the PIN", page: (c) => <FingerprintOffer kind="fingerprint" onDone={c} /> },
    ],
  },
  {
    title: "Every day",
    items: [
      { id: "lock", title: "The PIN", sub: "At every start. The letters rise", page: () => <Lock /> },
      { id: "change-pin", title: "Change the PIN", sub: "", page: (c) => <ChangePin onClose={c} /> },
    ],
  },
  {
    title: "When something stands in the way",
    items: [
      { id: "closed", title: "Closed for repairs", sub: "With your message and their next OPD", page: (c) => <ClosedPage closed={CLOSED} sample onLeave={c} /> },
      { id: "closed-open-end", title: "Closed, without a time", sub: "", page: (c) => <ClosedPage closed={{ ...CLOSED, backAt: null }} sample onLeave={c} /> },
      { id: "update", title: "A new version is needed", sub: "", page: () => <UpdateGate storeUrl={null} /> },
      { id: "paused", title: "The account is paused", sub: "", page: () => <PausedGate message="" /> },
      { id: "other", title: "Opened on another phone", sub: "", page: (c) => <OtherPhone onContinue={c} /> },
      { id: "ended", title: "The account has ended", sub: "", page: () => <Ended /> },
      { id: "offline", title: "No internet at the first start", sub: "", page: () => <NoInternet /> },
    ],
  },
  {
    title: "Before the phone asks",
    items: [
      { id: "notices", title: "Notices, for a student", sub: "", page: (c) => <NoticesPage side="student" onYes={c} onNo={c} /> },
      { id: "notices-admin", title: "Notices, for you", sub: "", page: (c) => <NoticesPage side="admin" onYes={c} onNo={c} /> },
      { id: "notices-blocked", title: "Notices, blocked by the phone", sub: "", page: (c) => <NoticesPage side="student" blocked onYes={c} onNo={c} /> },
      { id: "camera", title: "Camera", sub: "", page: (c) => <AskSheet open icon="camera" testID="ask-camera" title="May VIBHA use the camera?" why="To scan the code that stands in the room." ifNo="If you say no, type the six letters below the code." yes="Go on" onYes={c} other={{ word: "Type the letters instead", icon: "pen", run: c }} onClose={c} /> },
      { id: "photos", title: "Photos", sub: "Once, before they open", page: (c) => <PhotosSheet open onYes={c} onClose={c} /> },
    ],
  },
];
/** Panels stand over the list; pages cover it. */
const SHEETS = new Set(["camera", "photos", "change-pin"]);

export function GateGallery() {
  const { show, bare } = useLocalSearchParams<{ show?: string; bare?: string }>();
  const l = useLook();
  const insets = useSafeAreaInsets();
  const me = useSession((s) => s.me);
  const [on, setOn] = React.useState<string | null>(typeof show === "string" ? show : null);
  const [was, setWas] = React.useState(show);
  if (show !== was) {
    setWas(show);
    setOn(typeof show === "string" ? show : null);
  }
  const close = () => setOn(null);
  useBack(!!on && !SHEETS.has(on), close);
  if (process.env.EXPO_PUBLIC_API_MODE !== "mock" || !me) return <Redirect href="/" />;
  const one = LIST.flatMap((g) => g.items).find((x) => x.id === on);
  const node = one ? <React.Fragment key={one.id}>{one.page(close, me)}</React.Fragment> : null;
  return (
    <Screen title="Pages before and over the app" back testID="page-gates">
      <T tone="soft">Each opens as a student or you would meet it.</T>
      {LIST.map((g) => (
        <Group key={g.title} title={g.title}>
          <Card pad={false} gap={0}>
            {g.items.map((x) => (
              <Row key={x.id} flat title={x.title} sub={x.sub || undefined} onPress={() => setOn(x.id)} testID={`gate-${x.id}`} />
            ))}
          </Card>
        </Group>
      ))}
      {node ? (
        SHEETS.has(on!) ? (
          <>{node}</>
        ) : (
          <Above>
            <View style={{ flex: 1 }}>{node}</View>
            {bare ? null : (
              <View style={{ backgroundColor: l.c.strip, paddingBottom: insets.bottom }}>
                <Press onPress={close} label="Back to the list" testID="gate-close" style={{ alignItems: "center", justifyContent: "center" }}>
                  <T v="bold" style={{ color: l.c.onStrip }}>
                    Back to the list
                  </T>
                </Press>
              </View>
            )}
          </Above>
        )
      ) : null}
    </Screen>
  );
}
