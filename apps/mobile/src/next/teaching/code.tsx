import * as Brightness from "expo-brightness";
import { useKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Platform, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { toQR } from "toqr";

import { ApiFailure, messageOf } from "@/api/errors";
import type { ShowCode } from "@/clinic/contract";
import { secondsLeft, skewOf } from "@/clinic/logic";
import { sessionCalls, useSession } from "@/next/api/teaching";
import { Beside, Empty, goBack, Quiet, Round, Screen, T, useLook } from "@/next/kit";
import { useStart } from "./session-run";
import { quietly, useMay } from "./shared";
import { expected, phaseOf, whatOf } from "./words";

/** Full light while the code shows, and the light he had before after it. On Android and iPhone. */
function useBright() {
  useKeepAwake("show-code");
  React.useEffect(() => {
    if (Platform.OS === "web") return;
    let before: number | null = null;
    let live = true;
    void (async () => {
      try {
        before = await Brightness.getBrightnessAsync();
        if (live) await Brightness.setBrightnessAsync(1);
      } catch {
        /* a phone without this: the code still shows */
      }
    })();
    return () => {
      live = false;
      if (before !== null) void Brightness.setBrightnessAsync(before).catch(() => undefined);
    };
  }, []);
}

/** Every dark square as one path. Black on white in day and night: cameras read that best. */
function Qr({ text, size }: { text: string; size: number }) {
  const { d, n } = React.useMemo(() => {
    const flat = toQR(text);
    const w = Math.round(Math.sqrt(flat.length));
    let path = "";
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (flat[y * w + x]) path += `M${x + 4} ${y + 4}h1v1h-1z`;
    return { d: path, n: w + 8 };
  }, [text]);
  return (
    <View testID="code-qr" accessible accessibilityRole="image" accessibilityLabel="The code. Students scan it with the VIBHA app" style={{ width: size, height: size, borderRadius: 8, overflow: "hidden" }}>
      <Svg width={size} height={size} viewBox={`0 0 ${n} ${n}`}>
        <Rect width={n} height={n} fill="#ffffff" />
        <Path d={d} fill="#000000" />
      </Svg>
    </View>
  );
}

type Shown = { code: ShowCode; skew: number } | { fault: string; closed: boolean } | null;
/** T5. The code fills the screen for a room. A new one every 30 seconds. */
export function CodePage() {
  const id = String(useLocalSearchParams<{ id: string }>().id ?? "");
  const l = useLook();
  useBright();
  const { may } = useMay();
  const { start } = useStart();
  const q = useSession(id, true);
  const [shown, setShown] = React.useState<Shown>(null);
  const [now, setNow] = React.useState(() => Date.now());
  const [again, setAgain] = React.useState(0);
  React.useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      try {
        const code = await sessionCalls.code(id);
        if (!live) return;
        setShown({ code, skew: skewOf(code.validUntil, code.refreshInMs, Date.now()) });
        timer = setTimeout(() => void load(), Math.max(1000, Math.min(code.refreshInMs, 31_000)) + 250);
      } catch (e) {
        if (!live) return;
        const closed = e instanceof ApiFailure && (e.code === "conflict" || e.code === "forbidden");
        setShown({ fault: e instanceof ApiFailure && e.code === "network" ? "The code needs internet." : messageOf(e), closed });
        timer = setTimeout(() => void load(), closed ? 30_000 : 5000);
      }
    };
    void load();
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      live = false;
      if (timer) clearTimeout(timer);
      clearInterval(tick);
    };
  }, [id, again]);

  const d = q.data;
  const phase = d ? phaseOf(d) : null;
  const n = d?.session.counts;
  const close = () => goBack(`/admin/session/${id}`);
  /** The page of this session, also when the code was opened from Today. `ask`: what he wants to do there. */
  const toSession = (ask?: "hand" | "end") => router.dismissTo(`/admin/session/${encodeURIComponent(id)}${ask ? `?ask=${ask}.${Date.now()}` : ""}`);
  const left = shown && "code" in shown ? secondsLeft(shown.code.validUntil, now, shown.skew) : 0;
  const size = Math.round(Math.max(190, Math.min(l.width - 56, l.height - l.grow(300, 5), 460)));
  const title = n && (phase === "open" || phase === "paused") ? `${n.in + n.out} of ${expected(d!.session)} are in` : d ? whatOf(d.session).what : "The code";
  const state = phase === "before" && d?.tracking?.canStart ? "start" : phase === "ended" || phase === "cancelled" ? "over" : phase === "paused" ? "paused" : shown && "fault" in shown ? "fault" : "code";
  return (
    <Screen title={title} over={d ? whatOf(d.session).topic || undefined : undefined} still side={<Round icon="cross" label="Close" onPress={close} testID="code-close" />} scroll={state !== "code" || l.scale > 1.3} testID="code">
      {state === "start" ? (
        <Empty title="Press Start first" button={may ? "Start" : undefined} icon="play" onPress={() => start(id).then(() => setAgain((x) => x + 1))}>
          Then the code shows here and students can come in.
        </Empty>
      ) : state === "over" ? (
        <Empty title={phase === "cancelled" ? "This session is cancelled" : "This session is over"} button="Who came" onPress={() => toSession()}>
          Nobody can scan any more.
        </Empty>
      ) : state === "paused" ? (
        <Empty title="Coming in is paused" button={may ? "Go on" : undefined} onPress={() => sessionCalls.track(id, "resume").then(() => (void q.refetch(), setAgain((x) => x + 1)))}>
          Students cannot scan now.
        </Empty>
      ) : shown && "fault" in shown ? (
        <Empty title={shown.fault} button="Mark by hand" onPress={() => toSession("hand")}>
          {shown.closed ? undefined : "It comes back by itself. You can also mark by hand."}
        </Empty>
      ) : (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "space-evenly", gap: 12 }}>
          {shown && "code" in shown ? (
            <>
              <Qr text={shown.code.qr} size={size} />
              <View style={{ alignItems: "center", gap: 2 }}>
                <T v="display" center accessibilityLabel={`Code ${shown.code.code.split("").join(" ")}`} testID="code-letters" style={{ letterSpacing: Math.round(l.grow(4, 0.15)), fontSize: Math.min(56, l.width / 7.6), lineHeight: Math.min(64, l.width / 6.6) }}>
                  {shown.code.code}
                </T>
                <T tone="soft" center>{`Scan it, or type the letters. New in ${left} seconds`}</T>
              </View>
              <View accessible={false} style={{ width: size, height: 8, borderRadius: 3, backgroundColor: l.c.rest, overflow: "hidden" }}>
                <View style={{ width: `${Math.max(0, Math.min(100, (left / 30) * 100))}%`, height: 8, borderRadius: 3, backgroundColor: l.c.word }} />
              </View>
            </>
          ) : (
            <View style={{ width: size, height: size, borderRadius: 8, backgroundColor: l.c.card }} accessibilityLabel="Loading the code" />
          )}
          {may && d?.steps?.undoUntil && Date.parse(d.steps.undoUntil) > now ? (
            <Beside style={{ alignSelf: "stretch" }}>
            <Quiet icon="undo" onPress={() => quietly(() => sessionCalls.undoStart(id).then(close), "session.start", "Not started. Nobody was told")} testID="undo-start">
              Started by mistake
            </Quiet>
            </Beside>
          ) : null}
          {may ? (
            <Beside style={{ alignSelf: "stretch" }}>
              <Quiet icon="list" onPress={() => toSession()} testID="code-who">
                Who is in
              </Quiet>
              <Quiet icon="door" onPress={() => quietly(() => sessionCalls.end(id).then(() => toSession("end")), "session.end")} testID="code-end">
                End
              </Quiet>
            </Beside>
          ) : null}
        </View>
      )}
    </Screen>
  );
}
