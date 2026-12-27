import * as React from "react";

import { biometricAvailable, biometricKind, setBiometricEnabled, unlockWithBiometric, type BiometricKind } from "@/auth/biometric";
import { haptic } from "@/lib/haptics";
import { createStore } from "@/lib/store";
import { prefs } from "@/lib/storage";
import { Button, Quiet, T } from "@/next/kit";
import { Moment } from "./moment";

/**
 * Asked once, right after a PIN is chosen: open the app with the fingerprint (or face) from now on? The PIN stays.
 * "Not now" is remembered on this phone, and then it is never asked again by itself; the switch stands under
 * This phone (src/next/settings/phone.tsx). A yes goes with the sign-out, so after the next PIN it is asked again.
 */
const NO_KEY = "vibha.next.fingerprint-no.v1";
const offer = createStore<{ kind: BiometricKind | null }>({ kind: null });

/** Before the new PIN is saved: is there something to ask? Never throws, and never holds the PIN up for long. */
export async function readyFingerprintOffer(): Promise<void> {
  offer.set({ kind: null });
  const look = async () => {
    if ((await prefs.get(NO_KEY)) || !(await biometricAvailable())) return null;
    return biometricKind();
  };
  const kind = await Promise.race([look().catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 1500))]);
  offer.set({ kind });
}

export const useFingerprintOffer = (): BiometricKind | null => offer.use((s) => s.kind);
const close = () => offer.set({ kind: null });

const WORDS: Record<BiometricKind, { title: string; yes: string }> = {
  fingerprint: { title: "Open with your fingerprint?", yes: "Use my fingerprint" },
  face: { title: "Open with your face?", yes: "Use my face" },
  other: { title: "Open without the PIN?", yes: "Use fingerprint or face" },
};

export function FingerprintOffer({ kind, onDone = close }: { kind: BiometricKind; onDone?: () => void }) {
  const [failed, setFailed] = React.useState(false);
  const asking = React.useRef(false);
  const yes = async () => {
    // One phone prompt at a time.
    if (asking.current) return false;
    asking.current = true;
    const ok = await unlockWithBiometric("Is it you?");
    asking.current = false;
    if (!ok) {
      setFailed(true);
      return false;
    }
    await setBiometricEnabled(true);
    haptic.success();
    onDone();
    return true;
  };
  const no = () => {
    void prefs.set(NO_KEY, "1").catch(() => undefined);
    onDone();
  };
  return (
    <Moment
      testID="ask-fingerprint"
      title={WORDS[kind].title}
      lead={failed ? "That did not work. Try again, or go on with your PIN." : "It is quicker, and your PIN still works."}
      pose="hello"
      foot={
        <>
          <Button icon="key" onPress={yes} testID="ask-fingerprint-yes">
            {WORDS[kind].yes}
          </Button>
          <Quiet onPress={no} testID="ask-fingerprint-no">
            Not now
          </Quiet>
          <T v="small" center>
            You can change this under This phone.
          </T>
        </>
      }
    />
  );
}
