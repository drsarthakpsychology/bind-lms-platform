import { CameraView } from "expo-camera";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Platform, StyleSheet, View } from "react-native";

import { netStore } from "@/api/online";
import { clinicCalls } from "@/clinic/api";
import type { MarkResult, ScanStep } from "@/clinic/contract";
import { cleanCode, isCode, isUnsent, newAttemptId, scanBody, scanError } from "@/clinic/logic";
import { haptic } from "@/lib/haptics";
import { openPhoneSettings, usePermission } from "@/lib/permissions";
import { useQuietFeel } from "@/lib/quiet";
import { changed } from "@/next/connections";
import { BlueCard, Button, Facts, Field, goBack, Huge, Icon, Notice, openTab, Quiet, Screen, Stack, T, useLook, useRoom, Won } from "@/next/kit";
import { clockAt } from "./logic";

type Fault = { title: string; body: string };
type Held = { step: ScanStep; /** When the ticket runs out, on this phone's clock. */ until: number; dir: "in" | "out"; /** One mark: the same on every try, so it can never count twice. */ attempt: string };
type State = { k: "scan" } | { k: "busy" } | { k: "leave"; held: Held } | { k: "unsent"; held: Held } | { k: "fault"; f: Fault };

/**
 * Come in to a session. The camera reads the code in the room, or the six letters are typed; one read brings the
 * student in. A code read again by someone who is in asks whether they leave. A mark is sent now or not at all: it is
 * never kept for later, because a late code proves nothing.
 */
export function ScanCode() {
  // Attendance has its own feel: one buzz for the result and nothing else.
  useQuietFeel();
  const { typed: only } = useLocalSearchParams<{ typed?: string }>();
  const [state, setState] = React.useState<State>({ k: "scan" });
  const [code, setCode] = React.useState("");
  const [wrong, setWrong] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<MarkResult | null>(null);
  const [last, setLast] = React.useState<MarkResult | null>(null);
  if (done && done !== last) setLast(done);
  const lock = React.useRef(false);

  const fault = React.useCallback((f: Fault) => {
    haptic.warn();
    setCode("");
    // The server's sentence can begin with the title's own words: they are said once.
    const twice = `${f.title}. `;
    setState({ k: "fault", f: f.body.startsWith(twice) ? { ...f, body: f.body.slice(twice.length) } : f });
  }, []);
  const mark = React.useCallback(
    async (held: Held) => {
      if (Date.now() > held.until) return fault({ title: "That took too long", body: "Scan the code again." });
      if (netStore.get().offline) return setState({ k: "unsent", held });
      setState({ k: "busy" });
      try {
        const r = await clinicCalls.confirmMark({ ticket: held.step.ticket, direction: held.dir, attemptId: held.attempt });
        haptic.success();
        setDone(r);
        changed("session.in");
      } catch (e) {
        if (isUnsent(e)) setState({ k: "unsent", held });
        else fault(scanError(e));
      }
    },
    [fault],
  );
  const look = React.useCallback(
    async (body: { token?: string; code?: string }) => {
      if (lock.current) return;
      lock.current = true;
      setState({ k: "busy" });
      try {
        const step = await clinicCalls.identify(body);
        const held = { step, until: Date.now() + step.ticketMs, attempt: newAttemptId() };
        if (step.in.allowed) await mark({ ...held, dir: "in" });
        else if (step.out.allowed) setState({ k: "leave", held: { ...held, dir: "out" } });
        else fault({ title: step.state === "out" ? "You have been here already" : "Not possible now", body: step.in.reason ?? step.out.reason ?? "Ask Kavya to mark you." });
      } catch (e) {
        fault(scanError(e));
      } finally {
        lock.current = false;
      }
    },
    [mark, fault],
  );
  const read = React.useCallback(
    (text: string) => {
      const b = scanBody(text);
      if (b) void look(b);
      else fault({ title: "This is another code", body: "Scan the code on Kavya’s screen, or type the six letters under it." });
    },
    [look, fault],
  );
  const type = (raw: string) => {
    const c = cleanCode(raw);
    setCode(c);
    setWrong(null);
    // The sixth letter sends it: one tap less.
    if (isCode(c)) void look({ code: c });
  };
  const send = () => (isCode(code) ? void look({ code }) : setWrong("Six letters or numbers, as under the picture"));
  const again = () => setState({ k: "scan" });
  const busy = state.k === "busy";

  const typing = (
    <Field label={only ? "The code from the call" : "Or type the code"} help="Six letters and numbers" value={code} onChange={type} onDone={send} error={wrong} auto={!!only} off={busy} testID="scan-typed" />
  );
  return (
    <Screen
      title={state.k === "fault" ? state.f.title : state.k === "unsent" ? "Not counted yet" : state.k === "leave" ? "Do you leave now?" : only ? "Type the code" : "Scan the code"}
      back="/home"
      still
      dock={
        state.k === "fault" ? (
          <Button icon={only ? "pen" : "camera"} onPress={again} testID="scan-again">
            Try again
          </Button>
        ) : state.k === "unsent" ? (
          <Button icon="refresh" onPress={() => void mark(state.held)} testID="scan-retry">
            Send it again
          </Button>
        ) : state.k === "leave" ? (
          <Button icon="leave" onPress={() => void mark(state.held)} testID="scan-leave">
            I am leaving
          </Button>
        ) : only || code ? (
          <Button onPress={send} off={busy ? "Checking the code" : code.length < 6 && "Type six letters"} testID="scan-send">
            Come in
          </Button>
        ) : undefined
      }
      testID="scan"
    >
      {state.k === "fault" ? (
        <Stack>
          <T>{state.f.body}</T>
          {only ? null : typing}
        </Stack>
      ) : state.k === "unsent" ? (
        <Stack>
          <Notice tone="problem" icon="offline">
            It did not reach us. Check your internet and send it again.
          </Notice>
          <T tone="soft">It is not sent later by itself. If it does not work, tell Kavya in the room.</T>
        </Stack>
      ) : state.k === "leave" ? (
        <Stack>
          <BlueCard icon="people" kind={state.held.step.session.title} lead="You are in since" big={state.held.step.inAt ? clockAt(state.held.step.inAt) : "Here"} />
          <Quiet onPress={() => goBack("/home")}>No, I stay</Quiet>
        </Stack>
      ) : (
        <Stack gap={16}>
          {only ? null : <Scanner onRead={read} paused={busy} />}
          {busy ? <Facts items={[{ icon: "refresh", text: "Checking the code" }]} /> : only ? <T tone="soft">Kavya reads it out in the call.</T> : <T center>Point the camera at the code in the room</T>}
          {typing}
        </Stack>
      )}
      <Won open={!!done} title={last?.direction === "out" ? "You have left" : "You are in"} burst={last?.direction !== "out"} onClose={() => { setDone(null); openTab("/home"); }}>
        {last ? (
          <Stack gap={18}>
            <Huge>{clockAt(last.at)}</Huge>
            <Facts items={[{ icon: "book", text: last.session.title }, last.late && last.direction === "in" ? { icon: "late", text: "Counted as late" } : null, { icon: "eye", text: "Kavya sees it" }, last.direction === "in" ? { icon: "leave", text: "When you go, press I am leaving on Today" } : null]} />
          </Stack>
        ) : null}
      </Won>
    </Screen>
  );
}

/** The camera, with its own page of words for every state of the permission. Typing always works below it. */
function Scanner({ onRead, paused }: { onRead: (text: string) => void; paused: boolean }) {
  const l = useLook();
  const size = Math.min(useRoom(), 360, l.height * 0.46);
  const perm = usePermission("camera");
  const [broken, setBroken] = React.useState(false);
  const [turn, setTurn] = React.useState(0);
  const last = React.useRef({ text: "", at: 0 });
  const read = (r: { data: string }) => {
    const now = Date.now();
    // The camera tells the same code many times a second.
    if (paused || !r?.data || (last.current.text === r.data && now - last.current.at < 2500)) return;
    last.current = { text: r.data, at: now };
    onRead(r.data);
  };
  const box = { width: size, height: size, borderRadius: 8, overflow: "hidden", alignSelf: "center", backgroundColor: "#10131f" } as const;
  const web = Platform.OS === "web";
  const words = broken
    ? { t: "The camera did not start", b: "Close other apps that use it, or type the code.", w: "Try again", f: () => { setBroken(false); setTurn((n) => n + 1); } }
    : perm.state === "ask" || perm.state === "retry"
      ? { t: "The camera reads the code", b: "Nothing is filmed or kept. You can also type the code below.", w: "Allow the camera", f: () => void perm.ask() }
      : perm.state === "blocked"
        ? { t: "The camera is switched off", b: "Switch it on in the phone’s settings, or type the code.", w: "Open settings", f: openPhoneSettings }
        : perm.state === "unavailable" && !web
          ? { t: "No camera here", b: "Type the code below.", w: null, f: () => undefined }
          : null;
  if (words && !web)
    return (
      <View style={{ gap: 10 }} testID="scan-camera-off">
        <T v="h2">{words.t}</T>
        <T>{words.b}</T>
        {words.w ? (
          <Quiet icon="camera" onPress={words.f} testID="scan-allow">
            {words.w}
          </Quiet>
        ) : null}
      </View>
    );
  return (
    <View style={box} accessible accessibilityLabel="Camera. Point it at the code in the room." testID="scan-camera">
      {web || perm.state === "unknown" ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Icon name="qr" colour="#ffffff" size="large" />
        </View>
      ) : (
        <CameraView key={turn} style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ["qr"] }} onBarcodeScanned={paused ? undefined : read} onMountError={() => setBroken(true)} />
      )}
      <Corners colour={paused ? "#ffffff" : l.c.lime} />
    </View>
  );
}
function Corners({ colour }: { colour: string }) {
  const at = (p: object) => <View style={[{ position: "absolute", width: 44, height: 44, borderColor: colour }, p]} />;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { margin: 28 }]}>
      {at({ top: 0, left: 0, borderTopWidth: 7, borderLeftWidth: 7 })}
      {at({ top: 0, right: 0, borderTopWidth: 7, borderRightWidth: 7 })}
      {at({ bottom: 0, left: 0, borderBottomWidth: 7, borderLeftWidth: 7 })}
      {at({ bottom: 0, right: 0, borderBottomWidth: 7, borderRightWidth: 7 })}
    </View>
  );
}
