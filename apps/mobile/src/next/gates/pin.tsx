import * as React from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from "react-native-reanimated";

import { session, useSession } from "@/auth";
import { biometricEnabled, biometricKind, unlockWithBiometric } from "@/auth/biometric";
import { handoff } from "@/auth/handoff";
import { isWeakPin } from "@/auth/pin";
import { config } from "@/lib/config";
import { haptic } from "@/lib/haptics";
import { Above, Icon, Press, Quiet, Round, say, T, useBack, useLook } from "@/next/kit";
import { font, SPRING } from "@/next/kit/tokens";
import { readyFingerprintOffer } from "./fingerprint";
import { Moment } from "./moment";

type PinState = "rest" | "wrong" | "right";
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

/** One of the four blocks: it jumps up as a digit goes in, and all four hop when the PIN is right. */
function PinBlock({ i, on, state, size }: { i: number; on: boolean; state: PinState; size: number }) {
  const { calm } = useLook();
  const v = useSharedValue(1);
  React.useEffect(() => {
    if (!on || calm) return;
    v.set(0.55);
    v.set(withTiming(1, { duration: 200, easing: SPRING }));
  }, [on, calm, v]);
  const hop = useSharedValue(0);
  React.useEffect(() => {
    if (state === "right" && !calm) hop.set(withDelay(i * 45, withSequence(withTiming(-10, { duration: 110 }), withTiming(0, { duration: 160, easing: SPRING }))));
  }, [state, calm, i, hop]);
  const s = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }, { scale: v.value }] }));
  return (
    <View style={{ width: size, height: size, borderRadius: 7, backgroundColor: "rgba(255,255,255,0.18)" }}>
      {on ? (
        <Animated.View style={[{ flex: 1, borderRadius: 7, backgroundColor: state === "right" ? "#c9f04d" : state === "wrong" ? "#ffb4a6" : "#ffffff", alignItems: "center", justifyContent: "center" }, s]}>
          {state === "right" ? <Icon name="check" size="small" colour="#10131f" /> : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Four blocks and the app's own number keys, so a PIN never passes through a keyboard app. */
export function PinPad({ value, onChange, onDone, state, shake, off, line, bad }: { value: string; onChange: (v: string) => void; onDone: (pin: string) => void; state: PinState; shake: number; off?: boolean; line: string; bad: boolean }) {
  const l = useLook();
  const { c, calm, height } = l;
  const key = Math.max(48, Math.min(66, (height - 400) / 4));
  const x = useSharedValue(0);
  React.useEffect(() => {
    if (!shake || calm) return;
    x.set(withSequence(...[10, -9, 7, -5, 0].map((to) => withTiming(to, { duration: 55 }))));
  }, [shake, calm, x]);
  const s = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const press = (k: string) => {
    if (off) return;
    haptic.select();
    if (k === "del") return onChange(value.slice(0, -1));
    if (value.length >= config.pin.length) return;
    const next = value + k;
    onChange(next);
    if (next.length === config.pin.length) onDone(next);
  };
  return (
    <View style={{ gap: height < 700 ? 14 : 20, alignItems: "center" }}>
      <View style={{ minHeight: l.rem * 1.4, justifyContent: "center", flexDirection: "row", alignItems: "center", gap: 8 }}>
        {bad ? <Icon name="warn" size="small" /> : null}
        <T v={bad ? "bold" : "lead"} center style={{ flexShrink: 1 }} accessibilityLiveRegion="polite" testID="pin-line">
          {line}
        </T>
      </View>
      <Animated.View accessible accessibilityLabel={state === "right" ? "PIN accepted" : state === "wrong" ? "Wrong PIN" : `${value.length} of ${config.pin.length} digits entered`} accessibilityLiveRegion="polite" style={[{ flexDirection: "row", gap: 10 }, s]}>
        {Array.from({ length: config.pin.length }, (_, i) => (
          <PinBlock key={i} i={i} on={i < value.length || state === "right"} state={state} size={38} />
        ))}
      </Animated.View>
      <View style={{ width: "100%", maxWidth: 340, gap: 8 }}>
        {[0, 1, 2, 3].map((r) => (
          <View key={r} style={{ flexDirection: "row", gap: 8 }}>
            {KEYS.slice(r * 3, r * 3 + 3).map((k, i) => (
              <View key={i} style={{ flex: 1 }}>
                {k ? (
                  <Press onPress={() => press(k)} label={k === "del" ? "Delete" : k} testID={`pin-${k}`} squeeze={0.94} style={{ minHeight: key, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: k === "del" ? "transparent" : c.deep }}>
                    {k === "del" ? <Icon name="back" /> : <T style={{ fontFamily: font.number, fontSize: 30, lineHeight: 34 }}>{k}</T>}
                  </Press>
                ) : null}
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

/** What every PIN page shares: the digits, the shake and the clean start after a wrong one. */
function usePad() {
  const [value, setValue] = React.useState("");
  const [shake, setShake] = React.useState(0);
  const [state, setState] = React.useState<PinState>("rest");
  const [fault, setFault] = React.useState<string | null>(null);
  const no = (why: string) => {
    haptic.wrong();
    setFault(why);
    setShake((n) => n + 1);
    setState("wrong");
    setTimeout(() => {
      setState("rest");
      setValue("");
    }, 420);
  };
  const clean = () => {
    setFault(null);
    setTimeout(() => setValue(""), 160);
  };
  return { value, setValue, shake, state, setState, fault, setFault, no, clean };
}
const leftWords = (left: number) => (left === 1 ? "Wrong PIN. One more try, then you sign in again" : `Wrong PIN. ${left} tries left`);

/** Choose a PIN after signing in: once, and once more. */
export function SetPin() {
  const p = usePad();
  const [first, setFirst] = React.useState<string | null>(null);
  const done = (pin: string) => {
    if (first === null) {
      if (isWeakPin(pin)) return p.no("That one is easy to guess. Choose another");
      setFirst(pin);
      return p.clean();
    }
    if (pin !== first) {
      setFirst(null);
      return p.no("Those two did not match. Start again");
    }
    p.setState("right");
    haptic.success();
    setTimeout(() => {
      // This page stays until Today is drawn under it (src/lib/boot.ts, useOpening).
      handoff.set({ opening: true });
      void readyFingerprintOffer().then(() => session.choosePin(pin)).catch(() => {
        handoff.set({ opening: false });
        setFirst(null);
        p.no("The PIN could not be saved on this phone. Try again");
      });
    }, 340);
  };
  return (
    <Moment close testID="set-pin" title={p.state === "right" ? "All set" : first === null ? "Choose a PIN" : "Once more"} lead={first === null ? "Four digits. They open the app each time." : undefined} foot={first !== null && p.state !== "right" ? <Quiet onPress={() => (setFirst(null), p.clean())}>Start again</Quiet> : undefined}>
      <PinPad value={p.value} onChange={p.setValue} onDone={done} state={p.state} shake={p.shake} off={p.state !== "rest"} line={p.fault ?? (first === null ? "Your new PIN" : "The same four digits")} bad={!!p.fault} />
    </Moment>
  );
}

/** The lock: at every fresh start, with the letters rising, and after five minutes away. */
export function Lock() {
  const me = useSession((s) => s.me);
  const left = useSession((s) => s.triesLeft);
  const p = usePad();
  const [busy, setBusy] = React.useState(false);
  const [bio, setBio] = React.useState<string | null>(null);
  const asking = React.useRef(false);
  const { setState } = p;
  const tryBio = React.useCallback(async () => {
    // One phone prompt at a time: a second tap while it is up would stack another one.
    if (asking.current) return;
    asking.current = true;
    let ok = false;
    try {
      ok = await unlockWithBiometric();
    } finally {
      asking.current = false;
    }
    if (!ok) return;
    setState("right");
    haptic.success();
    session.openWithBiometric();
  }, [setState]);
  React.useEffect(() => {
    let live = true;
    void (async () => {
      if (!(await biometricEnabled())) return;
      const kind = await biometricKind();
      if (!live) return;
      setBio(kind === "face" ? "Use your face" : "Use your fingerprint");
      void tryBio();
    })();
    return () => {
      live = false;
    };
  }, [tryBio]);
  const done = async (pin: string) => {
    setBusy(true);
    const ok = await session.unlock(pin).catch(() => false);
    if (ok) {
      p.setState("right");
      haptic.success();
      return;
    }
    setBusy(false);
    p.no("wrong");
  };
  const first = me?.name?.replace(/^Dr\.? /, "").split(" ")[0];
  return (
    <Moment
      close
      rise
      testID="lock"
      title={first ? `Hello ${first}` : "Hello"}
      foot={
        <>
          {bio ? (
            <Quiet icon="lock" onPress={() => void tryBio()} testID="lock-biometric">
              {bio}
            </Quiet>
          ) : null}
          <Quiet onPress={() => void session.forgotPin()} testID="forgot-pin">
            I forgot my PIN
          </Quiet>
        </>
      }
    >
      <PinPad value={p.value} onChange={p.setValue} onDone={(pin) => void done(pin)} state={p.state} shake={p.shake} off={busy || p.state !== "rest"} line={p.fault && p.state !== "right" ? leftWords(left) : "Your PIN"} bad={!!p.fault && p.state !== "right"} />
    </Moment>
  );
}

/** Change the PIN: the present one, then the new one twice. A wrong present PIN counts like on the lock. */
export function ChangePin({ onClose }: { onClose: () => void }) {
  const p = usePad();
  const [step, setStep] = React.useState<"old" | "new" | "again">("old");
  const [fresh, setFresh] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  useBack(true, onClose);
  const go = (s: typeof step) => {
    setStep(s);
    p.clean();
  };
  const done = async (pin: string) => {
    if (step === "old") {
      setBusy(true);
      const r = await session.checkPin(pin).catch(() => ({ ok: false, triesLeft: 0 }));
      setBusy(false);
      return r.ok ? go("new") : p.no(leftWords(r.triesLeft));
    }
    if (step === "new") {
      if (isWeakPin(pin)) return p.no("That one is easy to guess. Choose another");
      setFresh(pin);
      return go("again");
    }
    if (pin !== fresh) {
      setStep("new");
      return p.no("Those two did not match. Choose the new one again");
    }
    setBusy(true);
    try {
      await session.changePin(pin);
      p.setState("right");
      haptic.success();
      say("Your PIN is changed");
      setTimeout(onClose, 520);
    } catch {
      setBusy(false);
      setStep("new");
      p.no("The PIN could not be saved on this phone. Try again");
    }
  };
  return (
    <Above>
      <Moment close testID="change-pin" title={step === "old" ? "Your PIN now" : step === "new" ? "The new PIN" : "Once more"} side={<Round icon="cross" label="Close" onPress={onClose} testID="change-pin-close" />}>
        <PinPad value={p.value} onChange={p.setValue} onDone={(x) => void done(x)} state={p.state} shake={p.shake} off={busy || p.state !== "rest"} line={p.fault ?? (step === "old" ? "So we know it is you" : step === "new" ? "Four digits" : "The same four digits")} bad={!!p.fault} />
      </Moment>
    </Above>
  );
}
