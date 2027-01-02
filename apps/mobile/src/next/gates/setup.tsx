import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { SetupCheckResult, SetupCompleteResult } from "@/api/contract";
import { ApiFailure, reasonOf } from "@/api/errors";
import { api, session } from "@/auth";
import { haptic } from "@/lib/haptics";
import { Blocks, Button, Card, Notice, Quiet, Skeleton, T } from "@/next/kit";
import { FormPage, Moment } from "./moment";
import { PasswordField, signInWords } from "./sign-in";

export const MIN_LETTERS = 12;
const WHY = {
  used: { t: "This link was used already", b: "Log in with the password you chose. If you do not know it, ask for a new link." },
  expired: { t: "This link is too old", b: "Links work for 3 days. We send you a new one." },
  unknown: { t: "This link does not work", b: "Open the newest link in your email, or ask for a new one." },
} as const;

/** The first setup, from the link in the welcome email: check the link, choose a password, in. */
export function Setup({ token }: { token: string }) {
  const q = useQuery({ queryKey: ["setup", token], queryFn: () => api.post<SetupCheckResult>("/auth/setup/check", { token }, { auth: false }), enabled: token.length > 0, gcTime: 0, staleTime: 0 });
  if (token && q.isError)
    return (
      <Moment
        testID="setup-offline"
        pose="think"
        title="We could not check your link"
        lead={reasonOf(q.error)}
        foot={
          <Button icon="refresh" onPress={() => q.refetch()}>
            Try again
          </Button>
        }
      />
    );
  if (!token || (q.data && !q.data.valid)) return <BadLink why={token ? ((q.data?.reason as keyof typeof WHY) ?? "unknown") : "unknown"} />;
  if (!q.data)
    return (
      <FormPage testID="setup-loading" title="One moment" lead="We check your link.">
        <Skeleton kind="rows" n={2} />
      </FormPage>
    );
  return <ChoosePassword token={token} email={q.data.email ?? null} />;
}

export function BadLink({ why }: { why: keyof typeof WHY }) {
  const w = WHY[why] ?? WHY.unknown;
  return (
    <Moment
      testID="setup-bad"
      pose="think"
      title={w.t}
      lead={w.b}
      foot={
        <>
          <Button icon="mail" onPress={() => router.replace("/forgot-password")} testID="setup-new-link">
            Send me a new link
          </Button>
          <Quiet onPress={() => router.replace("/sign-in")}>Log in</Quiet>
        </>
      }
    />
  );
}

export function ChoosePassword({ token, email }: { token: string; email: string | null }) {
  const [password, setPassword] = React.useState("");
  const [fault, setFault] = React.useState<string | null>(null);
  const long = password.length >= MIN_LETTERS;
  /** The password is saved and the link is spent: from here on only the log in is left. */
  const saved = React.useRef<string | null>(null);
  const busy = React.useRef(false);
  const save = async () => {
    if (busy.current) return false;
    if (!long) {
      setFault(`Use at least ${MIN_LETTERS} letters or numbers.`);
      haptic.warn();
      return false;
    }
    setFault(null);
    busy.current = true;
    try {
      if (!saved.current) {
        try {
          saved.current = (await api.post<SetupCompleteResult>("/auth/setup/complete", { token, password }, { auth: false })).email;
        } catch (e) {
          // Maybe it was saved and only the answer got lost: then this password already opens the account.
          if (!email || !(e instanceof ApiFailure) || e.details.reason !== "used") throw e;
          await session.signIn(email, password).catch((no: unknown) => {
            throw no instanceof ApiFailure && no.code === "invalid_credentials" ? e : no;
          });
          router.replace("/");
          return true;
        }
      }
      await session.signIn(saved.current, password);
      router.replace("/");
      return true;
    } catch (e) {
      haptic.warn();
      setFault(signInWords(e));
      return false;
    } finally {
      busy.current = false;
    }
  };
  return (
    <FormPage testID="setup" title="Choose your password" lead="Three or four words you remember are better than one hard word.">
      {email ? (
        <Card gap={2}>
          <T v="small">You log in with</T>
          <T v="bold">{email}</T>
        </Card>
      ) : null}
      <PasswordField label="New password" value={password} onChange={setPassword} onDone={() => void save()} testID="setup-password" />
      <View style={{ gap: 7 }} accessible accessibilityLabel={long ? "Long enough" : `${MIN_LETTERS - password.length} more needed`} accessibilityLiveRegion="polite">
        <Blocks kind="points" of={MIN_LETTERS} done={Math.min(MIN_LETTERS, password.length)} />
        <T v="small" tone={long ? "good" : undefined}>
          {long ? "Long enough" : password ? `${MIN_LETTERS - password.length} more` : `At least ${MIN_LETTERS} letters or numbers`}
        </T>
      </View>
      {fault ? <Notice tone="problem">{fault}</Notice> : null}
      <Button onPress={save} done="Saved" testID="setup-save">
        Save and go in
      </Button>
    </FormPage>
  );
}
