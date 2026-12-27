import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { RequestInvitationBody, RequestInvitationResult } from "@/api/contract";
import { messageOf } from "@/api/errors";
import { api } from "@/auth";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { useHomeWords } from "@/visitor/home-data";
import { validateRequest } from "@/visitor/request-rules";
import { Arrive, Beside, Button, Card, Field, forgetField, goBack, Grain, Group, Lines, Link, OnGround, open, Quiet, Room, Round, Row, Screen, Soch, Stack, StepLine, T, Tick, useLook, Won } from "@/next/kit";
import { font } from "@/next/kit/tokens";
import { Wordmark } from "@/next/frame/wordmark";
import { CareParts } from "./care";
import { Answer, Door, Words } from "./parts";
import { useStepBack } from "./use-back";

/** New here? What VIBHA is in one breath, how a day with a patient goes, and the way to join. Opened from the first page. */
export function AboutPage() {
  const l = useLook();
  const w = useHomeWords();
  const insets = useSafeAreaInsets();
  const wide = Math.min(l.width, 560);
  const room = wide - 32;
  const size = Math.min(l.grow(24, 1.5), l.width * 0.132);
  const lines = w.HERO.lines;
  return (
    <View style={{ flex: 1, backgroundColor: l.c.page }} testID="about">
      <StatusBar style="light" />
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} bounces={false}>
        <View style={{ backgroundColor: l.c.blue, alignItems: "center", borderBottomLeftRadius: 12, borderBottomRightRadius: 12, overflow: "hidden" }}>
          <Grain />
          <OnGround value="blue">
            <View style={{ width: wide, paddingHorizontal: 16, paddingTop: insets.top + 22, paddingBottom: 18, gap: 22 }}>
              <Room width={room}>
                <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 4 }}>
                  <View style={{ marginLeft: -12, marginTop: -4 }}>
                    <Round icon="back" label="Back" onPress={() => goBack("/welcome")} testID="back" />
                  </View>
                  <View>
                    <Wordmark size={30} rise />
                    <T v="lead">School of Psychology</T>
                  </View>
                </View>
                <View accessible accessibilityRole="header" accessibilityLabel={lines.join(" ")}>
                  {lines.map((t, i) => (
                    <Arrive key={t} i={i + 2}>
                      <View style={{ alignSelf: "flex-start" }}>
                        {i === lines.length - 1 ? <View style={{ position: "absolute", left: -5, right: -8, top: "16%", bottom: "4%", backgroundColor: "#e4f5ab", borderTopLeftRadius: 7, borderBottomRightRadius: 9, borderTopRightRadius: 3, borderBottomLeftRadius: 3, transform: [{ rotate: "-0.8deg" }] }} /> : null}
                        <T style={{ fontFamily: font.title, fontSize: size, lineHeight: size * 1.1, letterSpacing: -0.035 * size, color: i === lines.length - 1 ? "#10131f" : "#ffffff" }}>{t}</T>
                      </View>
                    </Arrive>
                  ))}
                </View>
                {l.fit === "tight" ? null : (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                    <Soch pose="hello" width={104} />
                    <T v="lead" flex>
                      You talk to the patient yourself. A psychiatrist supervises you.
                    </T>
                  </View>
                )}
                <View style={{ gap: 8 }}>
                  <Button icon="send" onPress={() => open("/request")} testID="about-request">
                    Ask to join
                  </Button>
                  <Quiet onPress={() => open("/sign-in")} testID="about-sign-in">
                    I am a student already
                  </Quiet>
                </View>
              </Room>
            </View>
          </OnGround>
        </View>
        <View style={{ alignItems: "center" }}>
          <View style={{ width: wide, paddingHorizontal: 16, paddingTop: 22, gap: 14 }}>
            <Room width={room}>
              <T v="h2">With one patient, it goes like this</T>
              <View style={{ gap: 8 }}>
                {w.PATIENTS.steps.map((s, i) => (
                  <Card key={s.title} gap={0}>
                    <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
                      <T style={{ fontFamily: font.number, fontSize: 40, lineHeight: 42, width: 26 }} tone="word">
                        {String(i + 1)}
                      </T>
                      <View style={{ flex: 1, gap: 2 }}>
                        <T v="h3">{s.title}</T>
                        <T tone="soft">{s.text}</T>
                      </View>
                    </View>
                  </Card>
                ))}
              </View>
              <Group title="People ask">
                {w.QUICK_ANSWERS.map((x) => (
                  <Answer key={x.q} q={x.q}>
                    {x.a}
                  </Answer>
                ))}
              </Group>
              <Group title="Who leads it">
                <Card>
                  <T v="h3">{w.FACULTY.lead.name}</T>
                  <T tone="soft">{w.FACULTY.lead.text}</T>
                </Card>
              </Group>
              <Group title="Free for everybody">
                <Beside min={8.4} gap={10}>
                  <Door icon="heart" tone="good" title="Take a moment" sub="Calm tools, self checks" to="/free" testID="about-free" />
                  <Door icon="certificate" title="Certificates" sub="Is one real?" to="/verify" testID="about-verify" />
                </Beside>
              </Group>
              <Group title="Talk to us">
                <Row icon="message" title="WhatsApp" sub={w.CLOSING.phone} onPress={() => void openLink(w.CLOSING.whatsappHref)} />
                <Row icon="phone" title="Call" sub={w.CLOSING.phone} onPress={() => void openLink(w.CLOSING.phoneHref)} />
                <Row icon="pin" title="Come and see" sub={w.CLOSING.address} />
              </Group>
              <View style={{ flexDirection: "row", gap: 20, paddingVertical: 8 }}>
                <Link onPress={() => void openLink(BRAND.privacyUrl)}>Privacy</Link>
                <Link onPress={() => void openLink(BRAND.privacyUrl.replace(/privacy$/, "terms"))}>Terms</Link>
              </View>
            </Room>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

type Status = RequestInvitationBody["status"];
const YOU: { id: Status; title: string }[] = [
  { id: "student", title: "I study" },
  { id: "early_career", title: "I just began to work" },
  { id: "practitioner", title: "I work in the field" },
  { id: "other", title: "Something else" },
];
const NEXT = ["We read it, usually within a few days.", "Kavya writes or calls, answers your questions and tells you your exact fee.", "When you join, you get a link to choose your password and sign in here."];

/** Asking to join, in two short steps. */
export function RequestPage() {
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [status, setStatus] = React.useState<Status>("student");
  const [message, setMessage] = React.useState("");
  const [agreed, setAgreed] = React.useState(false);
  const [fault, setFault] = React.useState<ReturnType<typeof validateRequest> & { all?: string }>({});
  const [sent, setSent] = React.useState(false);
  useStepBack(step > 0 && !sent, () => setStep(0));
  const clear = () => setFault({});
  const next = () => {
    const { name: a, email: b, phone: c } = validateRequest({ name, email, phone, agreed: true });
    const e = Object.fromEntries(Object.entries({ name: a, email: b, phone: c }).filter((x) => x[1]));
    setFault(e);
    if (!Object.keys(e).length) setStep(1);
  };
  const send = async () => {
    const e = validateRequest({ name, email, phone, agreed });
    setFault(e);
    if (Object.keys(e).length) return false;
    try {
      const body: RequestInvitationBody = { name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim() || undefined, status, message: message.trim() || undefined, policyAccepted: true };
      await api.post<RequestInvitationResult>("/public/request-invitation", body, { auth: false });
    } catch (err) {
      setFault({ all: `Not sent. ${messageOf(err)}` });
      return false;
    }
    ["join.name", "join.message"].forEach(forgetField);
    setTimeout(() => setSent(true), 500);
    return true;
  };
  const first = name.trim().split(/\s+/)[0];
  return (
    <Screen
      title="Ask to join"
      back="/welcome"
      still
      testID="request"
      dock={
        step === 0 ? (
          <Button key="n" onPress={next} testID="request-next">
            Next
          </Button>
        ) : (
          <Button key="s" icon="send" done="Sent" needsNet onPress={send} testID="request-send">
            Send
          </Button>
        )
      }
    >
      <StepLine words={["You", "A little more"]} on={step} onPress={setStep} />
      {step === 0 ? (
        <Stack gap={16}>
          <Field label="Your name" value={name} onChange={(t) => (setName(t), clear())} error={fault.name} keep="join.name" doneWord="next" testID="request-name" />
          <Field label="Email" type="email" value={email} onChange={(t) => (setEmail(t), clear())} error={fault.email} doneWord="next" testID="request-email" />
          <Field label="WhatsApp number" help="You can leave this empty." type="phone" value={phone} onChange={(t) => (setPhone(t), clear())} error={fault.phone} testID="request-phone" />
        </Stack>
      ) : (
        <Stack gap={16}>
          <View style={{ gap: 8 }}>
            <T v="bold">What do you do?</T>
            <Words label="What do you do" items={YOU} on={status} onChange={setStatus} testID="request-status" />
          </View>
          <Field label="Do you want to tell us more?" help="You can leave this empty." value={message} onChange={setMessage} lines={4} max={1000} keep="join.message" testID="request-message" />
          <View style={{ gap: 6 }}>
            <Tick on={agreed} title="I am 16 or older. If I am under 18, a parent agrees. I agree to the privacy policy." onPress={() => (setAgreed(!agreed), clear())} testID="request-agree" />
            {fault.agreed ? <T v="small" tone="problem">{fault.agreed}</T> : null}
            <Link onPress={() => void openLink(BRAND.privacyUrl)}>Read the privacy policy</Link>
          </View>
        </Stack>
      )}
      {fault.all ? (
        <Card tone="problem">
          <T>{fault.all}</T>
        </Card>
      ) : null}
      <Won open={sent} title={first ? `Thank you, ${first}` : "Thank you"} button="Back to the start" onClose={() => (setSent(false), goBack("/welcome"))}>
        <Lines items={NEXT} icon="next" />
      </Won>
    </Screen>
  );
}

/** The free pages: the same tools as inside, without an account. Nothing is kept. */
export function FreePage() {
  return (
    <Screen title="Take a moment" back="/welcome" testID="free">
      <CareParts base="/free" />
      <Card gap={12}>
        <T v="h3">Learn to do this for others</T>
        <T tone="soft">VIBHA trains you with real patients, supervised by psychiatrists.</T>
        <Quiet icon="send" onPress={() => open("/request")}>
          Ask to join
        </Quiet>
      </Card>
    </Screen>
  );
}
