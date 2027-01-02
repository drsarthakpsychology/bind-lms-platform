import * as React from "react";
import { Keyboard } from "react-native";

import { ApiFailure, messageOf } from "@/api/errors";
import { useOffline } from "@/api/online";
import { session, useSession } from "@/auth";
import { BRAND } from "@/lib/brand";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { Button, Field, Notice, Press, Quiet, T, goBack, open } from "@/next/kit";
import { FormPage, Moment } from "./moment";
import { typedEmail } from "./typed-email";

/** Plain words for what went wrong, whatever the server or the network said. */
export const signInWords = (e: unknown): string => {
  if (e instanceof ApiFailure) {
    if (e.code === "invalid_credentials") return "The email or the password is not right.";
    if (e.code === "rate_limited") return e.message || "Too many tries. Wait a minute, then try again.";
    if (e.code === "network") return "No internet. Check it, then try again.";
  }
  return messageOf(e);
};
const WHY: Record<string, string> = {
  pin_tries: "Too many wrong PINs. Log in to choose a new one.",
  forgot_pin: "Log in, then choose a new PIN.",
};

/** A password with Show beside it. */
export function PasswordField({ label, value, onChange, error, help, onDone, testID }: { label: string; value: string; onChange: (t: string) => void; error?: string; help?: string; onDone?: () => void; testID?: string }) {
  const [seen, setSeen] = React.useState(false);
  const show = (
    <Press onPress={() => setSeen(!seen)} label={seen ? "Hide the password" : "Show the password"} style={{ paddingHorizontal: 12, justifyContent: "center" }}>
      <T v="bold" tone="word">
        {seen ? "Hide" : "Show"}
      </T>
    </Press>
  );
  // A shown password stays an "email" kind of field, so the keyboard never changes its letters.
  return <Field label={label} type={seen ? "email" : "password"} value={value} onChange={onChange} error={error} help={help} onDone={onDone} doneWord="go" testID={testID} side={show} />;
}

/** Log in once with email and password. After that the PIN opens the app. */
export function SignIn() {
  const notice = useSession((s) => s.notice);
  const offline = useOffline();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fault, setFault] = React.useState<{ email?: string; password?: string; all?: string }>({});
  const busy = React.useRef(false);
  if (notice === "account_expired") return <Ended />;
  const send = async () => {
    if (busy.current) return false;
    const mail = email.trim();
    const e = { email: /^\S+@\S+\.\S+$/.test(mail) ? undefined : mail ? "That does not look like an email address." : "Write your email address.", password: password ? undefined : "Write your password." };
    setFault(e);
    if (e.email || e.password) {
      haptic.warn();
      return false;
    }
    Keyboard.dismiss();
    busy.current = true;
    try {
      await session.signIn(mail, password);
      return true;
    } catch (err) {
      haptic.warn();
      setFault({ all: signInWords(err) });
      return false;
    } finally {
      busy.current = false;
    }
  };
  return (
    <FormPage
      testID="sign-in"
      title="Log in"
      lead="Once on this phone. After that your PIN opens the app."
      onBack={() => goBack("/welcome")}
      foot={
        <Quiet icon="people" onPress={() => open("/request")}>
          Not a student? Ask for a call
        </Quiet>
      }
    >
      {notice && WHY[notice] ? <Notice tone="careful">{WHY[notice]}</Notice> : null}
      {offline ? (
        <Notice tone="careful" icon="offline">
          No internet. You need it to log in.
        </Notice>
      ) : null}
      {fault.all ? <Notice tone="problem">{fault.all}</Notice> : null}
      <Field label="Email" type="email" value={email} onChange={setEmail} error={fault.email} testID="email" doneWord="next" />
      <PasswordField label="Password" value={password} onChange={setPassword} error={fault.password} onDone={() => void send()} testID="password" />
      <Button onPress={send} done="Logged in" testID="sign-in-button">
        Log in
      </Button>
      <Quiet onPress={() => (typedEmail.set(email), open("/forgot-password"))} testID="forgot">
        I forgot my password
      </Quiet>
    </FormPage>
  );
}

/** The account has ended: what happened, that it is not a fault, and two ways on. */
export function Ended() {
  return (
    <Moment
      testID="ended"
      pose="hello"
      title="Your time here has ended"
      lead="This account cannot open VIBHA any more. Your certificates stay yours, and the check on them keeps working."
      foot={
        <>
          <Button icon="message" onPress={() => void openLink(`${BRAND.whatsapp}?text=${encodeURIComponent("Hi, my VIBHA account says my access has ended. Can you help?")}`)}>
            Write to us
          </Button>
          <Quiet onPress={() => session.clearNotice()} testID="ended-other">
            Use another account
          </Quiet>
        </>
      }
    />
  );
}
