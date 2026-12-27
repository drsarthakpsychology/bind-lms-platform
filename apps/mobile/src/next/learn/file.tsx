import { useVideoPlayer, VideoView } from "expo-video";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { BackHandler, Image, PixelRatio, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { setImmersive, watchHeadphonesOut } from "../../../modules/system-bars/src";

import type { Material } from "@/api/contract";
import { useMaterial } from "@/api/queries";
import { session, useSession } from "@/auth";
import { config } from "@/lib/config";
import { openLink } from "@/lib/open";
import { goLandscape, holdPortrait } from "@/lib/orientation";
import { keepVideoOnPhone, useScreenCaptured, useVideoCaptureBlock } from "@/lib/screenshots";
import { absoluteUrl, materialWebUrl, viewFor } from "@/lecture/material-rules";
import { usePdf, usePicture } from "@/lecture/use-pdf";
import { Watermark } from "@/lecture/watermark";
import { useCovered } from "@/next/frame/covered";
import { Above, Button, Card, Empty, Load, OnGround, Press, Round, Screen, Skeleton, T, useLook, useRoom } from "@/next/kit";
import { font } from "@/next/kit/tokens";

/** A lecture's file, read inside the app: it never goes to another app and nothing stays on the phone. */
export function LectureFile() {
  const { id = "", course } = useLocalSearchParams<{ id: string; course?: string }>();
  const q = useMaterial(String(id));
  const m = q.data;
  return (
    <Screen title={m?.title ?? "File"} back="/lectures" under={m ? [m.format?.toUpperCase(), m.week ? `Week ${m.week}` : null].filter(Boolean).join(", ") || undefined : undefined} testID="file" onRefresh={q.refetch}>
      <Load q={q} skeleton="card" what="this file">
        {(x) => <Inside m={x} course={typeof course === "string" ? course : x.courseId} />}
      </Load>
    </Screen>
  );
}

function Inside({ m, course }: { m: Material; course: string | null }) {
  switch (viewFor(m)) {
    case "pdf":
      return <Pages m={m} />;
    case "image":
      return <Picture m={m} />;
    case "media":
      return <Media m={m} />;
    case "link":
      return (
        <Card gap={12}>
          <T v="h3">This is a page on another website</T>
          <Button icon="link" onPress={() => void (m.url && openLink(m.url))}>
            Open it
          </Button>
        </Card>
      );
    default:
      return (
        <Empty title="Open this one on the website" button="Open the website" onPress={() => void openLink(materialWebUrl(m.id, course))} pose="think">
          The app shows PDFs, pictures, sound and video.
        </Empty>
      );
  }
}

const PAPER = "#ffffff";
function Pages({ m }: { m: Material }) {
  const { c, dark } = useLook();
  const room = useRoom();
  const [near, setNear] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const w = near ? room * 2 : room;
  const { sample, doc, pages } = usePdf(m, Math.round(w * PixelRatio.get()), attempt);
  if (doc.phase === "error" && !sample)
    return (
      <Empty title="Could not open this file" button="Try again" onPress={() => setAttempt((a) => a + 1)} pose="think">
        {doc.message}
      </Empty>
    );
  const count = sample ? 2 : doc.phase === "ready" ? doc.pages : 0;
  const all = (
    <View style={{ gap: 10 }}>
      {count ? null : <Skeleton kind="card" n={2} />}
      {Array.from({ length: count }, (_, i) => {
        const p = pages[i];
        return (
          <Press key={i} onPress={() => setNear((n) => !n)} label={`Page ${i + 1} of ${count}. Press to ${near ? "see it whole" : "come closer"}`} squeeze={1} style={{ width: w, height: p ? (w * p.height) / p.width : w * 1.34, borderRadius: 6, overflow: "hidden", backgroundColor: PAPER, borderWidth: 1, borderColor: c.line }}>
            {p ? <Image source={{ uri: p.uri }} resizeMode="contain" style={{ width: "100%", height: "100%", opacity: dark ? 0.92 : 1 }} /> : sample ? <SamplePage title={i ? "Scoring" : m.title} /> : null}
          </Press>
        );
      })}
    </View>
  );
  return (
    <View style={{ gap: 10 }}>
      <T v="small">Press a page to come closer. Nothing is kept on your phone.</T>
      {near ? (
        <ScrollView keyboardShouldPersistTaps="handled" horizontal showsHorizontalScrollIndicator={false}>
          {all}
        </ScrollView>
      ) : (
        all
      )}
    </View>
  );
}
function SamplePage({ title }: { title: string }) {
  return (
    <View style={{ padding: 22, gap: 14 }}>
      <T v="h3" style={{ color: "#10131f" }}>
        {title}
      </T>
      {[92, 80, 96, 70, 88, 60, 94, 76, 50].map((n, i) => (
        <View key={i} style={{ width: `${n}%`, height: 9, borderRadius: 3, backgroundColor: "#dfe2ea" }} />
      ))}
    </View>
  );
}

function useHeaders(): Record<string, string> | null {
  const [h, setH] = React.useState<Record<string, string> | null>(null);
  React.useEffect(() => {
    void session.authHeaders().then(setH);
  }, []);
  return h;
}
function Picture({ m }: { m: Material }) {
  const [attempt, setAttempt] = React.useState(0);
  const file = usePicture(m, attempt);
  const [shape, setShape] = React.useState(1);
  if (file.phase === "loading") return <Skeleton kind="card" n={1} />;
  if (file.phase === "error")
    return (
      <Empty title="Could not open this file" button="Try again" onPress={() => setAttempt((a) => a + 1)} pose="think">
        {file.message}
      </Empty>
    );
  return <Image accessibilityLabel={m.title} source={{ uri: file.uri }} resizeMode="contain" onLoad={(e) => { const s = e.nativeEvent.source; if (s?.width && s.height) setShape(s.width / s.height); }} style={{ width: "100%", aspectRatio: shape, borderRadius: 6 }} testID="file-picture" />;
}
function Media({ m }: { m: Material }) {
  const h = useHeaders();
  if (!h || config.apiMode === "mock") return <Skeleton kind="card" n={1} />;
  return <Plays m={m} headers={h} />;
}
function Plays({ m, headers }: { m: Material; headers: Record<string, string> }) {
  useVideoCaptureBlock();
  const player = useVideoPlayer({ uri: absoluteUrl(m.filePath ?? ""), headers }, (p) => {
    p.staysActiveInBackground = false;
    keepVideoOnPhone(p);
  });
  const [big, setBig] = React.useState(false);
  // iPhone: paused and hidden while the screen is recorded or shown somewhere else, like a lecture.
  const captured = useScreenCaptured();
  React.useEffect(() => {
    if (captured) player.pause();
  }, [captured, player]);
  // Another page on top, or headphones pulled out: it waits, like a lecture.
  useFocusEffect(
    React.useCallback(
      () => () => {
        setBig(false);
        try {
          player.pause();
        } catch {
          /* the page is closing and the player is gone already */
        }
      },
      [player],
    ),
  );
  React.useEffect(() => watchHeadphonesOut(() => player.pause()), [player]);
  useCovered(() => {
    player.pause();
    setBig(false);
  });
  // The same moving name as on a lecture, always the top layer of the picture.
  const name = useSession((s) => s.me?.watermark.text) ?? "VIBHA";
  if (captured)
    return (
      <Card tone="careful">
        <T v="bold">Your screen is being recorded or shown somewhere else, so this is hidden. Turn that off to carry on.</T>
      </Card>
    );
  const shape = { width: "100%", aspectRatio: m.kind === "audio" ? 3 : 16 / 9, backgroundColor: "#000000", borderRadius: 8 } as const;
  const picture = (style: React.ComponentProps<typeof View>["style"]) => (
    <View style={[style, { overflow: "hidden" }]}>
      <VideoView player={player} nativeControls fullscreenOptions={NO_PHONE_FULL} contentFit="contain" allowsPictureInPicture={false} style={StyleSheet.absoluteFill} />
      {m.kind === "audio" ? null : <Watermark text={name} font={font.medium} />}
    </View>
  );
  if (big)
    return (
      <>
        <View style={shape} />
        <Fills onClose={() => setBig(false)}>{picture(StyleSheet.absoluteFill)}</Fills>
      </>
    );
  return (
    <View style={{ gap: 10 }}>
      {picture(shape)}
      {m.kind === "audio" ? null : (
        <Button soft onPress={() => setBig(true)} testID="file-full">
          Full screen
        </Button>
      )}
    </View>
  );
}

/**
 * Android's own full screen is a second window, and the screenshot block does not reach it: a file could be recorded
 * there. So that button is off, and full screen is drawn inside the app's own window.
 */
const NO_PHONE_FULL = { enable: false };

function Fills({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const close = React.useRef(onClose);
  React.useEffect(() => {
    close.current = onClose;
  });
  React.useEffect(() => {
    void goLandscape();
    setImmersive(true);
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      close.current();
      return true;
    });
    return () => {
      sub.remove();
      setImmersive(false);
      void holdPortrait();
    };
  }, []);
  return (
    <Above>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "#000000" }]} testID="file-fills">
        <StatusBar hidden />
        {children}
        <View style={{ position: "absolute", top: insets.top + 4, left: insets.left + 4 }}>
          <OnGround value="blue">
            <Round icon="back" label="Leave full screen" onPress={onClose} testID="file-full-close" />
          </OnGround>
        </View>
      </View>
    </Above>
  );
}
