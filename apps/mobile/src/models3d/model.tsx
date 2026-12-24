import { Box, RotateCcw } from "lucide-react-native";
import * as React from "react";
import { AppState, Platform, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { Button } from "@/ds/button";
import { haptic } from "@/lib/haptics";
import { useMotionActive, useMotionTier } from "@/motion";
import { layout, space, useTheme } from "@/theme";
import { useLive } from "./live";
import type { BrainLook, NeuronState, ReceptorState, SynapseState } from "./shared/states";
import { webView, type WebViewHandle, type WebViewProps } from "./webview";

/**
 * A 3D model in the app: the website's own models, drawn by a small page that
 * ships inside the app and never touches the network. The drawing (`flat`)
 * shows until the model is ready, and stays when the phone cannot draw 3D,
 * or while another model is live. With less motion asked for, the model never
 * moves by itself: only the student's own finger turns it.
 */
type States = { brain: BrainLook; neuron: NeuronState; synapse: SynapseState; receptor: ReceptorState };

/** The web view itself. Only drawn once `has` says this build carries it. */
function Page(p: WebViewProps) {
  const View3D = webView();
  return View3D ? React.createElement(View3D, p) : null;
}

const START_MS = 12000;
let broken = false; // it cannot draw here: do not try again until the app restarts
let strikes = 0; // times in a row the phone closed the model while the student was looking at it
let backAt = 0; // when the app last came back to the front
AppState.addEventListener("change", (s) => {
  if (s === "active") backAt = Date.now();
});
/** iPhone tells about a page it closed in the background only once the app is back: this soon after is still that. */
const BACK_MS = 3000;

export function Model3D<K extends keyof States>({ kind, state, flat, label, height = 300, onPick }: { kind: K; state: States[K]; flat: React.ReactNode; label: string; height?: number; onPick?: (id: string) => void }) {
  const c = useTheme();
  const reduce = useReducedMotion();
  const { low } = useMotionTier();
  const active = useMotionActive();
  const [has] = React.useState(() => Platform.OS !== "web" && !broken && webView() !== null);
  const [failed, setFailed] = React.useState(false);
  const [asked, setAsked] = React.useState(false);
  const can = has && !failed;
  const box = React.useRef<React.ComponentRef<typeof View>>(null);
  // a phone with little memory shows the drawing first and opens 3D only when asked
  const seen = useLive(box, can && !low, can && asked);
  // The phone closed the page to save memory: the drawing shows, and the model loads again when it is next looked at.
  const [gone, setGone] = React.useState<false | "back" | "seen">(false);
  if (gone === "seen" && !seen) setGone(false);
  React.useEffect(() => {
    if (gone !== "back" || !active) return;
    const t = setTimeout(() => setGone(false), 300);
    return () => clearTimeout(t);
  }, [gone, active]);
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
    // the page and the brain are big: read them only when a model is first shown
    void Promise.all([import("./generated/page"), kind === "brain" ? import("./generated/brain") : null]).then(
      ([p, b]) => on && setPage({ html: p.PAGE, brain: b ? (low ? b.BRAIN : b.BRAIN_FULL) : undefined }),
      () => on && setFailed(true),
    );
    return () => {
      on = false;
    };
  }, [live, page, kind, low]);

  const json = JSON.stringify(state);
  const run = (js: string) => web.current?.injectJavaScript(`${js};true;`);
  const begin = () => {
    const colors = { fg: c.ink, bg: c.card, card: c.card, brand: c.sk.blue, primary: c.sk.lime, danger: "#c4271b" };
    run(`window.__vibha&&window.__vibha.start(${JSON.stringify(kind)},${json},${JSON.stringify(colors)},${low},${!!reduce},${page?.brain ? JSON.stringify(page.brain) : "undefined"})`);
  };
  React.useEffect(() => {
    if (ready) web.current?.injectJavaScript(`window.__vibha.show(${json});true;`);
  }, [ready, json]);
  React.useEffect(() => {
    if (ready) web.current?.injectJavaScript(`window.__vibha.pause(${!active});true;`);
  }, [ready, active]);
  // no first picture in time: give the drawing back
  React.useEffect(() => {
    if (!live || ready || !page) return;
    const t = setTimeout(() => setFailed(true), START_MS);
    return () => clearTimeout(t);
  }, [live, ready, page]);

  const fail = () => {
    broken = true;
    setFailed(true);
  };
  /** Closed for memory. In the background that is normal; in front of the student, twice in a row means this phone cannot hold it. */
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
      strikes = 0; // it draws and answers the finger
      setTurned(true);
    }
    else if (m.t === "pick" && m.id && onPick) {
      haptic.select();
      onPick(m.id);
    }
  };

  if (!can) return <>{flat}</>;
  return (
    <View ref={box} collapsable={false} style={{ gap: space[2] }}>
      {live && page ? (
        <View style={{ height, borderRadius: layout.radius, overflow: "hidden", borderWidth: 1, borderColor: c.cardLine, backgroundColor: c.card }} accessible accessibilityRole="image" accessibilityLabel={label}>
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
          {!ready ? <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, justifyContent: "center", backgroundColor: c.card }}>{flat}</View> : null}
        </View>
      ) : (
        flat
      )}
      {live && turned ? (
        <Button kind="quiet" label="Turn back" icon={<RotateCcw size={18} color={c.ink} />} onPress={() => (run("window.__vibha.home()"), setTurned(false))} testID="model-home" />
      ) : null}
      {!live && (low || asked) ? <Button kind="quiet" label="See it in 3D" icon={<Box size={18} color={c.ink} />} onPress={() => setAsked(true)} testID="model-open" /> : null}
    </View>
  );
}
