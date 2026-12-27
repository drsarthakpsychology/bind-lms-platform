"use client";

import { Maximize, Minimize, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Watermark } from "../../lessons/[lessonId]/watermark";

const clock = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
type Full = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FullDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
const inFull = () => document.fullscreenElement ?? (document as FullDoc).webkitFullscreenElement ?? null;

/**
 * A video file of a lecture. The same moving name and the same rule as the lecture player: the frame around the
 * picture fills the screen, never the picture alone, so the name is there in full screen too. The browser's own
 * buttons are left out because their full screen and small window would show the picture without the name.
 */
export function VideoViewer({ signedUrl, title, watermarkLabel }: { signedUrl: string; title: string; watermarkLabel: string }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [length, setLength] = useState(0);
  const [full, setFull] = useState(false);
  // An iPhone cannot fill the screen with a frame: the frame lies over the page instead.
  const [over, setOver] = useState(false);
  const [stopped, setStopped] = useState<"name" | "error" | null>(null);

  useEffect(() => {
    const onFull = () => setFull(Boolean(inFull()));
    const onHide = () => {
      if (document.hidden) video.current?.pause();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOver(false);
    };
    document.addEventListener("fullscreenchange", onFull);
    document.addEventListener("webkitfullscreenchange", onFull);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFull);
      document.removeEventListener("webkitfullscreenchange", onFull);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  // No small window: it has no name on it.
  useEffect(() => {
    const v = video.current;
    const out = () => void document.exitPictureInPicture?.().catch(() => undefined);
    v?.addEventListener("enterpictureinpicture", out);
    return () => v?.removeEventListener("enterpictureinpicture", out);
  }, []);
  const nameGone = useCallback(() => {
    video.current?.pause();
    setStopped("name");
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v || stopped) return;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };
  const fill = async () => {
    if (over) return setOver(false);
    try {
      if (inFull()) return void (document.exitFullscreen ? await document.exitFullscreen() : (document as FullDoc).webkitExitFullscreen?.());
      const el = box.current as Full | null;
      if (el?.requestFullscreen) await el.requestFullscreen();
      else if (el?.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      else setOver(true);
    } catch {
      /* the browser said no: it stays as it is */
    }
  };
  const big = full || over;
  const button = "inline-flex size-11 shrink-0 items-center justify-center rounded-md text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white";
  return (
    <div className="mx-auto flex h-full w-full max-w-5xl items-center justify-center p-3 sm:p-6">
      <div ref={box} data-testid="video-file" onContextMenu={(e) => e.preventDefault()} className={`plms-player aspect-video w-full overflow-hidden rounded-md${over ? " is-pseudo-fullscreen" : ""}`}>
        <video
          ref={video}
          src={signedUrl}
          aria-label={title}
          playsInline
          preload="metadata"
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nodownload nofullscreen noremoteplayback"
          x-webkit-airplay="deny"
          className="absolute inset-0 h-full w-full"
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
          onError={() => setStopped("error")}
        />
        <div className="pointer-events-none absolute inset-0">
          <Watermark label={watermarkLabel} onTamperDetected={nameGone} />
        </div>
        {stopped ? (
          <p role="alert" className="absolute inset-0 grid place-items-center bg-black p-6 text-center font-semibold text-white">
            {stopped === "name" ? "The video stopped. Load the page again to carry on." : "This video did not load. Check your internet and load the page again."}
          </p>
        ) : (
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-black/60 px-2 pb-[env(safe-area-inset-bottom)] text-white">
            <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className={button}>
              {playing ? <Pause className="size-5 fill-current" aria-hidden /> : <Play className="size-5 fill-current" aria-hidden />}
            </button>
            <input
              type="range"
              min={0}
              max={length || 0}
              step="any"
              value={at}
              onChange={(e) => {
                if (video.current) video.current.currentTime = Number(e.target.value);
                setAt(Number(e.target.value));
              }}
              aria-label="Place in the video"
              aria-valuetext={`${clock(at)} of ${clock(length)}`}
              className="h-11 min-w-0 flex-1 cursor-pointer accent-white"
            />
            <span className="text-numeric text-caption">
              {clock(at)} / {clock(length)}
            </span>
            <button type="button" onClick={() => void fill()} aria-label={big ? "Leave full screen" : "Full screen"} className={button}>
              {big ? <Minimize className="size-5" aria-hidden /> : <Maximize className="size-5" aria-hidden />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
