import * as React from "react";
import { Keyboard } from "react-native";

import { ApiFailure, messageOf } from "@/api/errors";
import { api } from "@/auth";
import { BRAND } from "@/lib/brand";
import { haptic } from "@/lib/haptics";
import { openLink } from "@/lib/open";
import { Button, Facts, Field, goBack, Notice, Quiet, T } from "@/next/kit";
import { FormPage } from "./moment";
import { typedEmail } from "./typed-email";

const chat = () => void openLink(`${BRAND.whatsapp}?text=${encodeURIComponent("Hi, I forgot my VIBHA password. Please send me a new link.")}`);
const PIN = "Forgot only your PIN? Press “I forgot my PIN” where the app asks for it, then log in with your password.";

/** POST /auth/forgot. `mailed` is false only when no mail can go out at all. It never says whether an email is known. */
type ForgotAnswer = { ok: true; mailed: boolean | null };

/** Forgot the password: the link comes by email at once. When that cannot work, Kavya sends it. */
export function Forgot() {
  const [email, setEmail] = React.useState(typedEmail.get);
  const [step, setStep] = React.useState<"ask" | "sent" | "chat">("ask");
  const [fault, setFault] = React.useState<{ email?: string; all?: string }>({});
  const back = () => (step === "sent" ? setStep("ask") : goBack("/sign-in"));
  const send = async () => {
    const mail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(mail)) {
      haptic.warn();
      setFault({ email: mail ? "That does not look like an email address." : "Write your email address." });
      return false;
    }
    Keyboard.dismiss();
    setFault({});
    try {
      const r = await api.post<Partial<ForgotAnswer>>("/auth/forgot", { email: mail }, { auth: false });
      setStep(r?.mailed === false ? "chat" : "sent");
    } catch (e) {
      // An older server has no such door: Kavya sends the link.
      if (e instanceof ApiFailure && (e.status === 404 || e.code === "not_found" || e.code === "unavailable")) setStep("chat");
      else {
        haptic.warn();
        setFault({ all: e instanceof ApiFailure && e.code === "rate_limited" ? "Too many tries. Wait a little, or write to Kavya." : `Not sent. ${messageOf(e)}` });
      }
    }
    return false;
  };
  const ask = (
    <Quiet icon="message" onPress={chat} testID="forgot-write">
      WhatsApp to Kavya
    </Quiet>
  );
  if (step === "chat")
    return (
      <FormPage testID="forgot-page" title="Write to Kavya" lead="The email does not go out right now. Kavya sends you the link himself." onBack={back}>
        <Button icon="message" onPress={chat} testID="forgot-write">
          WhatsApp to Kavya
        </Button>
        <T v="small">The message is ready, you only send it. He replies between 11 and 5, sometimes later.</T>
      </FormPage>
    );
  if (step === "sent")
    return (
      <FormPage testID="forgot-page" title="Look in your email" onBack={back} foot={ask}>
        <T testID="forgot-sent" accessibilityLiveRegion="polite">
          If this email is with us, the link is on its way. Look in spam too.
        </T>
        <Facts items={[{ icon: "mail", text: email.trim() }, { icon: "key", text: "The link opens a page where you choose a new password" }]} />
        <Button onPress={() => goBack("/sign-in")} testID="forgot-back">
          Back to log in
        </Button>
      </FormPage>
    );
  return (
    <FormPage testID="forgot-page" title="Forgot your password?" lead="Write your email. We send you a link to choose a new one." onBack={back} foot={ask}>
      {fault.all ? <Notice tone="problem">{fault.all}</Notice> : null}
      <Field label="Email" type="email" value={email} onChange={(t) => (setEmail(t), setFault({}))} error={fault.email} onDone={() => void send()} doneWord="send" testID="forgot-email" />
      <Button icon="mail" onPress={send} testID="forgot-send">
        Send me a link
      </Button>
      <T v="small">{PIN}</T>
    </FormPage>
  );
}
