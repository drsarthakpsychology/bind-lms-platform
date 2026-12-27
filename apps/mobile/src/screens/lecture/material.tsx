import { Stack, useLocalSearchParams } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import * as React from "react";
import { Image, PixelRatio, Pressable, ScrollView, useWindowDimensions, View } from "react-native";

import { watchHeadphonesOut } from "../../../modules/system-bars/src";
import type { Material } from "@/api/contract";
import { useMaterial } from "@/api/queries";
import { session } from "@/auth";
import { Button, QuietEmpty, Screen, Skeleton, Stone, T } from "@/ds";
import { Fetched } from "@/screens/learn/parts";
import { config } from "@/lib/config";
import { OnceHint } from "@/lib/once";
import { openLink } from "@/lib/open";
import { keepVideoOnPhone, useScreenCaptured, useVideoCaptureBlock } from "@/lib/screenshots";
import { absoluteUrl, materialWebUrl, viewFor } from "@/lecture/material-rules";
import { usePdf, usePicture } from "@/lecture/use-pdf";
import { fixed, layout, space, useTheme } from "@/theme";

export { absoluteUrl, materialWebUrl, viewFor, type MaterialView } from "@/lecture/material-rules";

/**
 * A lecture material, opened inside the app. PDFs are drawn page by page by
 * the phone's own renderer (modules/pdf-pages), images and audio or video
 * play here too, so the file never goes to another app and the app-wide
 * screenshot block covers it. The downloaded file and the page pictures live
 * in the app's private cache and are deleted when the reader closes (no
 * offline copies, as agreed).
 */

function fileUrl(m: Material): string {
  return absoluteUrl(m.filePath ?? "");
}

/* --------------------------------------------------------------------- pdf */

function PdfReader({ m }: { m: Material }) {
  const c = useTheme();
  const { width } = useWindowDimensions();
  const [zoom, setZoom] = React.useState(false);
  const { sample: mock, doc, pages: rendered } = usePdf(m, Math.round((zoom ? width * 2 : width - layout.gutter * 2) * PixelRatio.get()), 0);

  if (mock) return <MockPages title={m.title} />;
  if (doc.phase === "error") return <QuietEmpty testID="material-error" title="Could not open this file" body={doc.message} />;
  if (doc.phase === "loading") {
    return (
      <View style={{ gap: space[3] }} testID="material-loading">
        <Skeleton h={Math.round((width - layout.gutter * 2) * 1.3)} r={layout.radius} />
      </View>
    );
  }
  const w = zoom ? width * 2 : width - layout.gutter * 2;
  const pages = (
    <View style={{ gap: space[3] }}>
      {Array.from({ length: doc.pages }, (_, i) => {
        const p = rendered[i];
        const h = p ? (w * p.height) / p.width : w * 1.3;
        return (
          <Pressable
            key={i}
            accessibilityRole="image"
            accessibilityLabel={`Page ${i + 1} of ${doc.pages}. Tap to ${zoom ? "fit the screen" : "zoom in"}`}
            onPress={() => {
              setZoom((z) => !z);
            }}
            style={{ width: w, height: h, backgroundColor: c.paper, borderRadius: layout.radius, overflow: "hidden" }}
          >
            {p ? <Image source={{ uri: p.uri }} style={{ width: "100%", height: "100%", opacity: c.dark ? 0.9 : 1 }} resizeMode="contain" /> : <Skeleton w="100%" h={h} r={0} />}
          </Pressable>
        );
      })}
    </View>
  );
  return zoom ? (
    <ScrollView keyboardShouldPersistTaps="handled" horizontal showsHorizontalScrollIndicator={false}>
      {pages}
    </ScrollView>
  ) : (
    pages
  );
}

/** Mock mode and the browser build: two sample pages, so the screen can be built and checked. */
function MockPages({ title }: { title: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[3] }} testID="material-pages">
      {[1, 2].map((p) => (
        <View key={p} accessibilityLabel={`Page ${p} of 2`} style={{ aspectRatio: 1 / 1.3, backgroundColor: c.paper, borderRadius: layout.radius, borderWidth: 1, borderColor: c.hairline, padding: space[5], gap: space[3] }}>
          <T v="h3" style={{ color: c.onPaper }}>
            {p === 1 ? title : "Scoring"}
          </T>
          {Array.from({ length: 9 }, (_, i) => (
            <View key={i} style={{ height: 8, width: `${[92, 80, 96, 70, 88, 60, 94, 76, 50][i]}%`, borderRadius: 4, backgroundColor: c.paperLine }} />
          ))}
          <T v="caption" style={{ color: c.onPaperMuted, marginTop: "auto" }}>
            Page {p} of 2 · sample
          </T>
        </View>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------ image, media */

function ImageView({ m }: { m: Material }) {
  const file = usePicture(m, 0);
  if (file.phase === "loading") return <Skeleton h={300} r={8} />;
  if (file.phase === "error") return <QuietEmpty testID="material-error" title="Could not open this file" body={file.message} />;
  return <Image accessibilityLabel={m.title} source={{ uri: file.uri }} style={{ width: "100%", aspectRatio: 1 }} resizeMode="contain" />;
}

function MediaPlayer({ m, headers }: { m: Material; headers: Record<string, string> }) {
  useVideoCaptureBlock();
  const player = useVideoPlayer({ uri: fileUrl(m), headers }, (p) => {
    p.staysActiveInBackground = false;
    keepVideoOnPhone(p);
  });
  // iPhone: paused and hidden while the screen is recorded or mirrored, like the lecture.
  const captured = useScreenCaptured();
  React.useEffect(() => {
    if (captured) player.pause();
  }, [captured, player]);
  React.useEffect(() => watchHeadphonesOut(() => player.pause()), [player]);
  if (captured) {
    return (
      <View testID="material-captured" style={{ width: "100%", minHeight: 120, backgroundColor: fixed.black, borderRadius: 8, alignItems: "center", justifyContent: "center", padding: space[5] }}>
        <T center style={{ color: fixed.onVideo }}>
          Screen recording or mirroring is on, so this is hidden. Turn it off to carry on.
        </T>
      </View>
    );
  }
  // No full screen of Android's own: that is a second window, which the screenshot block does not reach.
  return <VideoView player={player} nativeControls fullscreenOptions={{ enable: false }} contentFit="contain" allowsPictureInPicture={false} style={{ width: "100%", aspectRatio: m.kind === "audio" ? 3 : 16 / 9, backgroundColor: fixed.black, borderRadius: 8 }} />;
}

function MediaView({ m }: { m: Material }) {
  const [headers, setHeaders] = React.useState<Record<string, string> | null>(null);
  React.useEffect(() => {
    void session.authHeaders().then(setHeaders);
  }, []);
  if (!headers || config.apiMode === "mock") return <Skeleton h={180} r={8} />;
  return <MediaPlayer m={m} headers={headers} />;
}

/* ------------------------------------------------------------------ screen */

export function MaterialBody({ m, courseId, titled = true }: { m: Material; courseId?: string | null; /** False when the screen already shows the title on the field. */ titled?: boolean }) {
  const view = viewFor(m);
  return (
    <>
      {titled ? (
        <View style={{ gap: space[1] }}>
          <T v="h2">{m.title}</T>
          <T v="small" tone="muted">
            {metaOf(m)}
          </T>
        </View>
      ) : null}
      {view === "pdf" ? (
        <OnceHint id="material-pdf" v="small" tone="muted">
          Tap a page to zoom. Nothing is saved on your phone.
        </OnceHint>
      ) : null}
      {view === "pdf" ? <PdfReader m={m} /> : null}
      {view === "image" ? <ImageView m={m} /> : null}
      {view === "media" ? <MediaView m={m} /> : null}
      {view === "link" ? (
        <Stone>
          <View style={{ gap: space[3] }}>
            <T v="h3">This material is a page on another website</T>
            <T v="small" tone="muted">
              It opens in your browser.
            </T>
            <Button label="Open the link" onPress={() => m.url && void openLink(m.url)} testID="material-link" />
          </View>
        </Stone>
      ) : null}
      {view === "other" ? <QuietEmpty testID="material-other" title="Open this one on the website" body="The app shows PDFs, pictures, audio and video. This kind of file opens on the website for now." action={{ label: "Open on the website", onPress: () => void openLink(materialWebUrl(m.id, courseId)) }} /> : null}
    </>
  );
}

function metaOf(m: Material): string {
  return [m.format?.toUpperCase(), m.week ? `Week ${m.week}` : null].filter(Boolean).join(" · ");
}

export function MaterialScreen() {
  const { id = "", course } = useLocalSearchParams<{ id: string; course?: string | string[] }>();
  const q = useMaterial(String(id));
  const courseId = Array.isArray(course) ? course[0] : course;
  return (
    <Screen testID="material" title={q.data?.title} lead={q.data ? metaOf(q.data) || undefined : undefined} gap={space[4]}>
      <Stack.Screen options={{ title: "" }} />
      <Fetched q={q} what="this material" skeleton={<Skeleton h={420} r={layout.radius} />}>
        {(m) => <MaterialBody m={m} courseId={courseId || m.courseId} titled={false} />}
      </Fetched>
    </Screen>
  );
}
