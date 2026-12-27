import * as React from "react";
import { View } from "react-native";

import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { Block, Button, Card, Row, T, goBack } from "@/next/kit";
import { FormPage } from "./moment";

const STEPS = [
  { t: "Write to us on WhatsApp", s: "The message is ready, you only send it" },
  { t: "Open the link in your email", s: "It works once, for 3 days" },
  { t: "Choose a new password", s: "Then you are in" },
];

/** Forgot the password: the school sends a fresh link. Three steps, one button. */
export function Forgot() {
  return (
    <FormPage
      testID="forgot-page"
      title="A new password in three steps"
      onBack={() => goBack("/sign-in")}
      foot={
        <Button icon="message" onPress={() => void openLink(`${BRAND.whatsapp}?text=${encodeURIComponent("Hi, I forgot my VIBHA password. Please send me a new link.")}`)} testID="forgot-write">
          Write to us
        </Button>
      }
    >
      <Card pad={false} gap={0}>
        {STEPS.map((x, i) => (
          <Row key={x.t} flat lead={<View style={{ width: 40 }}><Block tone={i ? "empty" : "full"} size={40}>{i + 1}</Block></View>} title={x.t} sub={x.s} />
        ))}
      </Card>
      <T tone="soft">Forgot only your PIN? Press “I forgot my PIN” where the app asks for it, then sign in with your password.</T>
    </FormPage>
  );
}
