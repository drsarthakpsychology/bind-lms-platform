import { useIsFocused } from "expo-router";
import * as React from "react";
import { AppState, Image, Platform, Pressable, View } from "react-native";

import { haptic } from "@/lib/haptics";
import { useLive } from "@/models3d/live";
import { BRAIN_SPOTS } from "@/models3d/shared/brain-spots";
import type { BrainLook, NeuronState } from "@/models3d/shared/states";
import { webView, type WebViewHandle, type WebViewProps } from "@/models3d/webview";
import { Quiet, T, useLook } from "@/next/kit";
import { font, radius } from "@/next/kit/tokens";

/**
 * The 3D brain and nerve cell, in the new look. The model is the website's own, in a small page inside the app that
 * never uses the internet. Its picture stands there first, and stays where the phone cannot draw it. With less
 * movement asked for only the finger turns it. For subjects too: import from here.
 */
type States = { brain: BrainLook; neuron: NeuronState };
function Page(p: WebViewProps) {
  const View3D = webView();
  return View3D ? React.createElement(View3D, p) : null;
}
const START_MS = 12_000;
/** iPhone tells about a page it closed in the background only when the app is back: this soon after is still that. */
const BACK_MS = 3000;
let broken = false;
let strikes = 0;
let backAt = 0;
AppState.addEventListener("change", (s) => {
  if (s === "active") backAt = Date.now();
});
const HEIGHT = { brain: 300, neuron: 220 } as const;

export function Model<K extends keyof States>({ kind, state, flat, label, onPick }: { kind: K; state: States[K]; flat: React.ReactNode; label: string; onPick?: (id: string) => void }) {
  const { c, calm, weak } = useLook();
  const front = useIsFocused();
  const [has] = React.useState(() => Platform.OS !== "web" && !broken && webView() !== null);
  const [failed, setFailed] = React.useState(false);
  const [asked, setAsked] = React.useState(false);
  const can = has && !failed;
  const box = React.useRef<React.ComponentRef<typeof View>>(null);
  // A weak phone shows the picture and opens 3D only when asked.
  const seen = useLive(box, can && front && !weak, can && front && asked);
  const [gone, setGone] = React.useState<false | "back" | "seen">(false);
  if (gone === "seen" && !seen) setGone(false);
  React.useEffect(() => {
    if (gone !== "back" || !front) return;
    const t = setTimeout(() => setGone(false), 300);
    return () => clearTimeout(t);
  }, [gone, front]);
  const live = seen && !gone;
  const [ready, setReady] = React.useState(false);
  const [turned, setTurned] = React.useState(false);
  const web = React.useRef<WebViewHandle>(null);
  const [page, setPage] = React.useState<{ html: string; brain?: string } | null>(null);
  if (!live && ready) {
    setReady(false);
    setTurned(false);
  }
  React.useEffect(() => {
    if (!live || page) return;
    let on = true;
    // Both are big: read only when a model is first shown.
    void Promise.all([import("@/models3d/generated/page"), kind === "brain" ? import("@/models3d/generated/brain") : null]).then(
      ([p, b]) => on && setPage({ html: p.PAGE, brain: b ? (weak ? b.BRAIN : b.BRAIN_FULL) : undefined }),
      () => on && setFailed(true),
    );
    return () => {
      on = false;
    };
  }, [live, page, kind, weak]);
  const json = JSON.stringify(state);
  const run = (js: string) => web.current?.injectJavaScript(`${js};true;`);
  const begin = () => {
    const colours = { fg: c.ink, bg: c.card, card: c.card, brand: c.blue, primary: c.lime, danger: c.brick };
    run(`window.__vibha&&window.__vibha.start(${JSON.stringify(kind)},${json},${JSON.stringify(colours)},${weak},${calm},${page?.brain ? JSON.stringify(page.brain) : "undefined"})`);
  };
  React.useEffect(() => {
    if (ready) web.current?.injectJavaScript(`window.__vibha.show(${json});true;`);
  }, [ready, json]);
  React.useEffect(() => {
    if (ready) web.current?.injectJavaScript(`window.__vibha.pause(${!front});true;`);
  }, [ready, front]);
  React.useEffect(() => {
    if (!live || ready || !page) return;
    const t = setTimeout(() => setFailed(true), START_MS);
    return () => clearTimeout(t);
  }, [live, ready, page]);
  const fail = () => {
    broken = true;
    setFailed(true);
  };
  /** Closed for memory: normal in the background; twice in a row in front of the student means this phone cannot hold it. */
  const lost = () => {
    const away = AppState.currentState !== "active" || Date.now() - backAt < BACK_MS;
    if (!away && ++strikes >= 2) return fail();
    setGone(away ? "back" : "seen");
  };
  const heard = (data: string) => {
    let m: { t?: string; id?: string | null };
    try {
      m = JSON.parse(data) as typeof m;
    } catch {
      return;
    }
    if (m.t === "ready") setReady(true);
    else if (m.t === "fail") setFailed(true);
    else if (m.t === "turn") {
      strikes = 0;
      setTurned(true);
    } else if (m.t === "pick" && m.id && onPick) {
      haptic.select();
      onPick(m.id);
    }
  };
  if (!can) return <>{flat}</>;
  return (
    <View ref={box} collapsable={false} style={{ gap: 8 }}>
      {live && page ? (
        <View style={{ height: HEIGHT[kind], borderRadius: radius, overflow: "hidden", backgroundColor: c.card }} accessible accessibilityRole="image" accessibilityLabel={label}>
          <Page
            ref={web}
            testID={`model-${kind}`}
            source={{ html: page.html, baseUrl: "about:blank" }}
            originWhitelist={["about:*"]}
            onShouldStartLoadWithRequest={(r) => r.url.startsWith("about:")}
            onLoadEnd={begin}
            onMessage={(e) => heard(e.nativeEvent.data)}
            onError={fail}
            onRenderProcessGone={lost}
            onContentProcessDidTerminate={lost}
            javaScriptEnabled
            domStorageEnabled={false}
            allowFileAccess={false}
            setSupportMultipleWindows={false}
            nestedScrollEnabled
            scrollEnabled={false}
            bounces={false}
            overScrollMode="never"
            textZoom={100}
            style={{ flex: 1, backgroundColor: "transparent", opacity: ready ? 1 : 0.01 }}
          />
          {!ready ? (
            <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, justifyContent: "center", backgroundColor: c.card }}>
              {flat}
            </View>
          ) : null}
        </View>
      ) : (
        flat
      )}
      {live && turned ? (
        <Quiet icon="undo" onPress={() => (run("window.__vibha.home()"), setTurned(false))} testID="model-home">
          Turn back
        </Quiet>
      ) : null}
      {!live && (weak || asked) ? (
        <Quiet icon="eye" onPress={() => setAsked(true)} testID="model-open">
          See it in 3D
        </Quiet>
      ) : null}
    </View>
  );
}

/* eslint-disable @typescript-eslint/no-require-imports */
const STILL = {
  "brain-inside": require("../../../../assets/models/still-brain-inside.webp") as number,
  "brain-side": require("../../../../assets/models/still-brain-side.webp") as number,
  "neuron-bare": require("../../../../assets/models/still-neuron-bare.webp") as number,
  "neuron-myelin": require("../../../../assets/models/still-neuron-myelin.webp") as number,
  "path-mesocortical": require("../../../../assets/models/still-path-mesocortical.webp") as number,
  "path-mesolimbic": require("../../../../assets/models/still-path-mesolimbic.webp") as number,
  "path-nigrostriatal": require("../../../../assets/models/still-path-nigrostriatal.webp") as number,
  "path-tuberoinfundibular": require("../../../../assets/models/still-path-tuberoinfundibular.webp") as number,
};
/** The picture of a model: before it is ready, and where 3D cannot run. */
export function Still({ name, label }: { name: keyof typeof STILL; label: string }) {
  return (
    <View style={{ width: "100%", aspectRatio: name.startsWith("neuron") ? 360 / 230 : 360 / 310, borderRadius: radius, overflow: "hidden", backgroundColor: "#ffffff" }}>
      <Image source={STILL[name]} accessible accessibilityLabel={label} resizeMode="contain" style={{ width: "100%", height: "100%" }} />
    </View>
  );
}
export function BrainStill({ focus, pick, inside, onPick, label }: { focus: string[]; pick: string | null; inside: boolean; onPick: (id: string) => void; label: string }) {
  const { c } = useLook();
  return (
    <View testID="brain-still">
      <Still name={inside ? "brain-inside" : "brain-side"} label={label} />
      {focus.map((id, k) => {
        const at = BRAIN_SPOTS[id];
        if (!at) return null;
        const on = id === pick;
        return (
          <Pressable key={id} onPress={() => onPick(id)} hitSlop={12} importantForAccessibility="no" style={{ position: "absolute", left: `${at[0]}%`, top: `${at[1]}%`, marginLeft: -13, marginTop: -13, width: 26, height: 26, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: on ? c.blue : "#10131f", zIndex: on ? 2 : 1 }}>
            <T style={{ fontFamily: font.bold, fontSize: 15, lineHeight: 18, color: "#ffffff" }}>{String(k + 1)}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
