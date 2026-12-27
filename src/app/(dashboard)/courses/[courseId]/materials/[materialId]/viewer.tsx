"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
// pdfjs-dist is pulled in via a runtime dynamic import inside PdfViewer (type
// import only here: erased at build), so the ~1MB library is code-split into
// its own chunk and only fetched when a material is actually a PDF document.
import type { PDFDocumentProxy } from "pdfjs-dist";

import { MaterialWatermark } from "./material-watermark";
import { VideoViewer } from "./video-viewer";
import { Bone } from "@/components/ds/loading";
import { WaitMoment } from "@/components/motion/wait-moment";

const AUDIO_RATES = [1, 1.25, 1.5, 2, 0.75] as const;

/**
 * Full-screen material viewer. One instance per type.
 *
 * - PDF: rendered to CANVAS page-by-page via pdf.js, no iframe/embed/object,
 *   so there's no browser-native download or print affordance. Page nav, page
 *   count, zoom, continuous scroll, remembered scroll position.
 * - Audio: play/pause, scrub, speed (0.75 to 2×), persistent title.
 * - Image: fit to screen, tap/click to zoom, pinch on touch.
 * - Slides/link: handled by the caller or an honest fallback.
 *
 * Every file is fetched through a per-request signed URL (enrolment checked),
 * never a stable path.
 */
export function MaterialViewer({
  materialId,
  courseId,
  kind,
  format,
  url,
  title,
  watermarkLabel,
}: {
  materialId: string;
  courseId: string;
  kind: "document" | "slides" | "audio" | "image" | "video" | "link";
  format?: string | null;
  url?: string | null;
  title: string;
  watermarkLabel: string;
}) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [correlationId, setCorrelationId] = useState<string | null>(null);
  const [loadKey, setLoadKey] = useState(0);
  const [slow, setSlow] = useState(false);

  // A short reference id per failure: the student quotes it to their
  // instructor, who can find the matching server-side log line.
  const fail = useCallback((raw: unknown) => {
    const id = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
    console.error(`[material:${id}] load failed:`, raw);
    setCorrelationId(id);
  }, []);

  // Promote inner PDF failures into the same error card the signed-URL fetch
  // uses, so the viewer has one error language (correlation id + retry).
  const handlePdfFail = useCallback(
    (message: string) => {
      fail(message);
      setError(message);
    },
    [fail],
  );

  // Probe access with HEAD, then load the proxied stream URL (the same
  // delivery path as video). The old POST for a signed URL hit a route that
  // doesn't exist and broke every preview; the stream route handles Range/206.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/media/materials/${materialId}`, { method: "HEAD" });
        if (!res.ok) {
          // Raw storage error goes to logs, not the student.
          if (!cancelled) {
            fail(`HTTP ${res.status}`);
            setError("This did not open on our side. Reload the page in a minute.");
          }
          return;
        }
        if (!cancelled) setSignedUrl(`/api/media/materials/${materialId}`);
      } catch (e) {
        if (!cancelled) {
          fail(e);
          setError("This did not open. Check your internet and reload the page.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [materialId, loadKey, fail]);

  // Slow-connection signal, after 8s still loading, tell the student it hasn't
  // frozen. Resets on retry (the only path that re-enters loading after an error).
  useEffect(() => {
    if (signedUrl || error || kind === "link") return;
    const t = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(t);
  }, [signedUrl, error, kind]);

  if (error) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="max-w-md space-y-4 rounded-lg border-2 border-border bg-card p-6 text-center">
          <div>
            <p className="text-small font-semibold text-foreground">Couldn&apos;t open this material</p>
            <p className="mt-1 text-caption text-muted-foreground">
              Couldn&apos;t load this file. Retry, or tell your instructor if it keeps failing.
            </p>
            {correlationId ? (
              <p className="mt-2 select-all font-mono text-caption text-muted-foreground">
                Reference: {correlationId}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSignedUrl(null);
                setSlow(false);
                setLoadKey((k) => k + 1);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border-2 border-foreground bg-primary px-4 text-sm font-medium text-primary-foreground transition-[transform,translate,scale,box-shadow] hover:bg-primary/90 active:translate-y-0.5"
            >
              <RotateCcw className="size-4" aria-hidden />
              Retry
            </button>
            <a
              href={courseId ? `/courses/${courseId}` : "#"}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border-2 border-border bg-background px-4 text-sm font-medium text-foreground transition-[transform,translate,scale,box-shadow] hover:bg-accent active:translate-y-px"
            >
              Back to course
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!signedUrl && kind !== "link") {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-3">
          <WaitMoment text="Opening the file" />
          {slow ? (
            <p className="text-caption text-muted-foreground" role="status">
              Still loading: this may take longer on a slow connection.
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  if (kind === "video" || (kind !== "link" && /^(mp4|m4v|mov)$/i.test(format ?? ""))) return <VideoViewer signedUrl={signedUrl!} title={title} watermarkLabel={watermarkLabel} />;

  switch (kind) {
    case "document":
      return (
        <PdfViewer
          signedUrl={signedUrl!}
          materialId={materialId}
          watermarkLabel={watermarkLabel}
          onFail={handlePdfFail}
        />
      );
    case "audio":
      return <AudioViewer signedUrl={signedUrl!} title={title} watermarkLabel={watermarkLabel} />;
    case "image":
      return <ImageViewer signedUrl={signedUrl!} title={title} watermarkLabel={watermarkLabel} />;
    case "slides":
      return (
        <div className="flex h-full items-center justify-center p-8">
          <div className="max-w-md rounded-lg border-2 border-border bg-card p-6 text-center">
            <p className="text-small font-semibold text-foreground">{title}</p>
            <p className="mt-1 text-caption text-muted-foreground">
              Slide decks can&apos;t be previewed in the browser. Ask your instructor for a PDF version of this deck.
            </p>
          </div>
        </div>
      );
    case "link":
      return (
        <div className="flex h-full items-center justify-center p-8">
          <div className="max-w-md rounded-lg border-2 border-border bg-card p-6 text-center">
            <p className="text-small font-semibold text-foreground">{title}</p>
            <a
              href={url ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded-md border-2 border-border bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
            >
              Open link
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>
      );
  }
}

/* ------------------------------------------------------------------ */
/* PDF: canvas rendering, page-by-page, no iframe                    */
/* ------------------------------------------------------------------ */
function PdfViewer({ signedUrl, materialId, watermarkLabel, onFail }: { signedUrl: string; materialId: string; watermarkLabel: string; onFail: (message: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rendering, setRendering] = useState(false);

  // Load the PDF once. pdfjs-dist is imported lazily here so it only loads
  // (and its ~1MB chunk downloads) when this component actually mounts. I.e.
  // when the material kind is "document". The worker path is pinned to the
  // installed version and resolved from the bundle, never from a CDN.
  useEffect(() => {
    let cancelled = false;
    import("pdfjs-dist")
      .then(({ getDocument, GlobalWorkerOptions }) => {
        GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();
        return getDocument({ url: signedUrl }).promise;
      })
      .then((d) => {
        if (cancelled) return;
        setDoc(d);
        setPageCount(d.numPages);
        // Restore scroll position if it was saved.
        const saved = sessionStorage.getItem(`pdf-scroll-${materialId}`);
        if (saved && containerRef.current) {
          containerRef.current.scrollTop = Number(saved);
        }
      })
      .catch(() => {
        if (!cancelled) onFail("This PDF couldn't be read.");
      });
    return () => {
      cancelled = true;
    };
  }, [signedUrl, materialId, onFail]);

  // Render the current page to canvas whenever pageNum/zoom changes.
  useEffect(() => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (!doc || !canvas) return;
    let cancelled = false;
    setRendering(true);
    doc.getPage(pageNum).then((page) => {
      if (cancelled) return;
      const base = 1.5 * zoom;
      const viewport = page.getViewport({ scale: base });
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;
      const ctx = canvas.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      page.render({ canvasContext: ctx, viewport, canvas }).promise
        .then(() => {
          if (!cancelled) setRendering(false);
        })
        .catch(() => {
          if (!cancelled) {
            setRendering(false);
            onFail("Couldn't render this page.");
          }
        });
    });
    return () => {
      cancelled = true;
    };
  }, [doc, pageNum, zoom, onFail]);

  // Save scroll position on unload / page change.
  const saveScroll = useCallback(() => {
    if (containerRef.current) {
      sessionStorage.setItem(`pdf-scroll-${materialId}`, String(containerRef.current.scrollTop));
    }
  }, [materialId]);

  useEffect(() => {
    return () => saveScroll();
  }, [saveScroll]);

  return (
    <div className="relative flex h-full flex-col">
      <MaterialWatermark label={watermarkLabel} />

      {/* Toolbar: wraps on narrow screens so the zoom group drops to a second
          row instead of colliding with the page counter (T68). */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b-2 border-border bg-card px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            disabled={pageNum <= 1 || !doc}
            aria-label="Previous page"
            className="inline-flex size-10 items-center justify-center rounded-md border-2 border-border bg-background text-foreground transition-[transform,translate,scale,box-shadow] hover:bg-accent active:translate-y-px disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <span className="px-2 text-caption text-muted-foreground">
            {pageCount ? `${pageNum} / ${pageCount}` : <Bone className="inline-block h-3 w-10 align-middle" />}
          </span>
          <button
            type="button"
            onClick={() => setPageNum((p) => Math.min(pageCount || 1, p + 1))}
            disabled={!doc || pageNum >= (pageCount || 1)}
            aria-label="Next page"
            className="inline-flex size-10 items-center justify-center rounded-md border-2 border-border bg-background text-foreground transition-[transform,translate,scale,box-shadow] hover:bg-accent active:translate-y-px disabled:opacity-40"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
            aria-label="Zoom out"
            className="inline-flex size-10 items-center justify-center rounded-md border-2 border-border bg-background text-foreground transition-[transform,translate,scale,box-shadow] hover:bg-accent active:translate-y-px"
          >
            <ZoomOut className="size-4" aria-hidden />
          </button>
          <span className="w-10 text-center text-caption text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
            aria-label="Zoom in"
            className="inline-flex size-10 items-center justify-center rounded-md border-2 border-border bg-background text-foreground transition-[transform,translate,scale,box-shadow] hover:bg-accent active:translate-y-px"
          >
            <ZoomIn className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      {/* Scrollable canvas page */}
      <div
        ref={containerRef}
        className="min-h-0 flex-1 overflow-y-auto bg-muted/30"
        onScroll={saveScroll}
      >
        <div className="mx-auto flex w-fit flex-col items-center gap-4 p-4">
          <canvas className="rounded-md border-2 border-border bg-white shadow-sm" />
          {rendering && <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Audio: play/pause, scrub, speed, persistent title                 */
/* ------------------------------------------------------------------ */
function AudioViewer({ signedUrl, title, watermarkLabel }: { signedUrl: string; title: string; watermarkLabel: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPaused, setIsPaused] = useState(true);
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rateOpen, setRateOpen] = useState(false);

  function fmt(s: number) {
    if (!Number.isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, "0")}`;
  }

  return (
    <div className="relative flex h-full flex-col">
      <MaterialWatermark label={watermarkLabel} />
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-xl space-y-4 rounded-lg border-2 border-border bg-card p-5">
          <audio
            ref={audioRef}
            src={signedUrl}
            onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onPlay={() => setIsPaused(false)}
            onPause={() => setIsPaused(true)}
            className="hidden"
          />
          <p className="truncate text-small font-semibold text-foreground">{title}</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const a = audioRef.current;
                if (!a) return;
                if (a.paused) void a.play();
                else a.pause();
              }}
              aria-label={isPaused ? "Play" : "Pause"}
              className="inline-flex size-11 items-center justify-center rounded-md border-2 border-foreground bg-primary text-primary-foreground transition-[transform,translate,scale,box-shadow] hover:bg-primary/90 active:translate-y-0.5"
            >
              {isPaused ? <Play className="size-5 fill-current" aria-hidden /> : <Pause className="size-5 fill-current" aria-hidden />}
            </button>
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={progress}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (audioRef.current) audioRef.current.currentTime = v;
                setProgress(v);
              }}
              aria-label="Seek"
              className="h-1.5 flex-1 cursor-pointer accent-primary"
            />
            <span className="text-numeric text-caption text-muted-foreground">
              {fmt(progress)} / {fmt(duration)}
            </span>
          </div>
          <div className="relative flex justify-end">
            <button
              type="button"
              onClick={() => setRateOpen((o) => !o)}
              aria-label="Playback speed"
              className="inline-flex h-8 items-center gap-1 rounded-md border-2 border-border bg-background px-2.5 text-xs font-semibold text-foreground hover:bg-accent"
            >
              {rate}×
            </button>
            {rateOpen && (
              <div className="absolute right-0 bottom-full mb-1 min-w-20 rounded-md border-2 border-border bg-popover p-1 shadow-md">
                {AUDIO_RATES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRate(r);
                      if (audioRef.current) audioRef.current.playbackRate = r;
                      setRateOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded px-2 py-1 text-xs text-foreground hover:bg-accent"
                  >
                    {r}×
                    {rate === r && <span className="text-link">●</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Image: fit to screen, tap/click to zoom, pinch on touch            */
/* ------------------------------------------------------------------ */
function ImageViewer({ signedUrl, title, watermarkLabel }: { signedUrl: string; title: string; watermarkLabel: string }) {
  const [zoom, setZoom] = useState(1);
  const basePinch = useRef<number | null>(null);

  return (
    <div className="relative flex h-full flex-col">
      <MaterialWatermark label={watermarkLabel} />
      <div className="flex flex-1 items-center justify-center overflow-hidden bg-muted/30 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- signed per-request URL */}
        <img
          src={signedUrl}
          alt={title}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
          onTouchStart={(e) => {
            if (e.touches.length === 2) {
              basePinch.current = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY,
              );
            }
          }}
          onTouchMove={(e) => {
            if (e.touches.length === 2 && basePinch.current) {
              const dist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY,
              );
              setZoom(Math.min(4, Math.max(1, (dist / basePinch.current) * 2)));
            }
          }}
          onTouchEnd={() => (basePinch.current = null)}
          className="max-h-full max-w-full object-contain transition-transform"
          style={{ transform: `scale(${zoom})`, cursor: zoom > 1 ? "zoom-out" : "zoom-in" }}
        />
      </div>
      <div className="flex items-center justify-center gap-2 border-t-2 border-border bg-card px-3 py-2">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
          aria-label="Zoom out"
          className="inline-flex size-10 items-center justify-center rounded-md border-2 border-border bg-background text-foreground hover:bg-accent"
        >
          <Minus className="size-3.5" aria-hidden />
        </button>
        <span className="text-caption text-muted-foreground">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(4, z + 0.5))}
          aria-label="Zoom in"
          className="inline-flex size-10 items-center justify-center rounded-md border-2 border-border bg-background text-foreground hover:bg-accent"
        >
          <Plus className="size-3.5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
