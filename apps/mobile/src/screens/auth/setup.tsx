import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Lock, MessageCircle } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";

import type { SetupCheckResult, SetupCompleteResult } from "@/api/contract";
import { ApiFailure, messageOf, reasonOf } from "@/api/errors";
import { api, session } from "@/auth";
import { Button, QuietEmpty, Screen, Skeleton, T } from "@/ds";
import { BRAND } from "@/lib/brand";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { springs } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { AuthField, SubmitButton } from "@/visitor/form";

const REASON: Record<string, string> = {
  used: "This setup link was already used. Sign in with the password you chose, or ask us for a new link.",
  expired: "This setup link has run out. Ask us for a new one on WhatsApp.",
  unknown: "This setup link is not valid. Open the newest link from your email.",
};

/** Opened from the setup link in the welcome email: choose a password, then straight in. */
export function SetupScreen({ token }: { token: string }) {
  const check = useQuery({ queryKey: ["setup", token], queryFn: () => api.post<SetupCheckResult>("/auth/setup/check", { token }, { auth: false }), enabled: token.length > 0, gcTime: 0, staleTime: 0 });
  const [password, setPassword] = React.useState("");
  const [again, setAgain] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const c = useTheme();

  const submit = async () => {
    if (password.length < 12) return setError("Use at least 12 characters.");
    if (password !== again) return setError("The two passwords do not match.");
    setError(null);
    setBusy(true);
    try {
      const done = await api.post<SetupCompleteResult>("/auth/setup/complete", { token, password }, { auth: false });
      await session.signIn(done.email, password);
      haptic.success();
      setDone(true);
      router.replace("/");
    } catch (e) {
      haptic.warn();
      setError(e instanceof ApiFailure ? e.message : messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  if (!token || check.isError || (check.data && !check.data.valid)) {
    const reason = !token ? "unknown" : (check.data?.reason ?? "unknown");
    // A failed check is not a bad link: say so, and offer Try again first.
    const failed = check.isError;
    const help = (
      <Button
        kind={failed ? "quiet" : "primary"}
        label="Ask us on WhatsApp"
        icon={<MessageCircle size={20} color={failed ? c.ink : c.onPrimary} strokeWidth={2} />}
        onPress={() => void openLink(`${BRAND.whatsapp}?text=${encodeURIComponent("Hi, my VIBHA setup link does not work. Please send me a new one.")}`)}
        testID="setup-whatsapp"
      />
    );
    return (
      <Screen
        safeTop
        testID="setup-invalid"
        title={failed ? "Could not check your link" : "This link cannot be used"}
        gap={space[4]}
        footer={
          failed ? (
            <View style={{ gap: space[3] }}>
              <Button label="Try again" onPress={() => void check.refetch()} testID="setup-retry" />
              {help}
            </View>
          ) : (
            help
          )
        }
      >
        <QuietEmpty testID="setup-invalid-note" title={failed ? "Your link is not checked yet" : "Ask for a new link"} body={failed ? reasonOf(check.error) : REASON[reason]} action={{ label: "Go to sign in", onPress: () => router.replace("/sign-in") }} />
      </Screen>
    );
  }
  if (!check.data) {
    return (
      <Screen safeTop testID="setup-loading" title="Choose your password" lead="Checking your link" gap={space[5]}>
        <Skeleton h={56} r={layout.radius} />
        <Skeleton h={56} r={layout.radius} />
        <Skeleton h={56} r={28} />
      </Screen>
    );
  }
  return (
    <Screen safeTop testID="setup" title="Choose your password" lead={check.data.email ? `For ${check.data.email}` : "One step, then you are in."} gap={space[5]}>
      <AuthField label="New password" icon={Lock} value={password} onChangeText={setPassword} secret autoComplete="new-password" textContentType="newPassword" autoCapitalize="none" testID="setup-password" />
      <Strength length={password.length} />
      <AuthField label="Type it again" icon={Lock} value={again} onChangeText={setAgain} secret autoComplete="new-password" textContentType="newPassword" autoCapitalize="none" returnKeyType="go" onSubmitEditing={() => void submit()} error={again.length >= password.length && again.length > 0 && again !== password ? "The two passwords do not match." : null} testID="setup-again" />
      {error ? (
        <View style={{ backgroundColor: c.alertBg, borderRadius: layout.radius, padding: space[4] }}>
          <T v="small" tone="alert" accessibilityLiveRegion="polite" testID="setup-error">
            {error}
          </T>
        </View>
      ) : null}
      <SubmitButton label="Save and sign in" busyLabel="Saving" doneLabel="Saved" state={busy ? "busy" : done ? "done" : "idle"} onPress={() => void submit()} testID="setup-submit" />
    </Screen>
  );
}

/** Four bars that fill as the password grows towards 12 characters (the minimum), and a plain line. */
function Strength({ length }: { length: number }) {
  const c = useTheme();
  const steps = [3, 6, 9, 12];
  return (
    <View accessible accessibilityLabel={length >= 12 ? "Long enough" : `${12 - length} more characters needed`} style={{ gap: space[2], marginTop: -space[2], paddingHorizontal: space[1] }}>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {steps.map((n) => (
          <Bar key={n} on={length >= n} color={length >= 12 ? c.ok : c.link} track={c.card} />
        ))}
      </View>
      <T v="small" tone="muted">
        {length >= 12 ? "Long enough." : length === 0 ? "At least 12 characters." : `${12 - length} more to go.`}
      </T>
    </View>
  );
}

function Bar({ on, color, track }: { on: boolean; color: string; track: string }) {
  const reduce = useReducedMotion();
  const v = useSharedValue(on ? 1 : 0);
  React.useEffect(() => {
    v.set(reduce ? (on ? 1 : 0) : withSpring(on ? 1 : 0, springs.toggle));
  }, [on, reduce, v]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scaleX: v.value }] }));
  return (
    <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: track, overflow: "hidden" }}>
      <Animated.View style={[{ flex: 1, borderRadius: 3, backgroundColor: color, transformOrigin: "left" }, anim]} />
    </View>
  );
}
