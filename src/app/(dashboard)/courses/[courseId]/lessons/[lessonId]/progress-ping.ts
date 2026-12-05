export const PROGRESS_PING_MS = 30_000;

type PingVideo = { paused: boolean; duration: number; currentTime: number };
type Save = (watched: number, duration: number, opts?: { now?: boolean }) => void;

/**
 * Lecture position saves: every 30 seconds while playing, and straight away
 * when the tab is hidden, the page is closed, or the player is torn down, so
 * the last position is never lost. Pause and end are saved by the player's own
 * handlers. Nothing is saved while a "Still watching?" check is open.
 * Returns the function that stops it.
 */
export function startProgressPing(opts: {
  getVideo: () => PingVideo | null | undefined;
  isAsking: () => boolean;
  save: Save;
  doc?: Pick<Document, "addEventListener" | "removeEventListener" | "hidden">;
  win?: Pick<Window, "addEventListener" | "removeEventListener">;
  setInterval?: typeof setInterval;
  clearInterval?: typeof clearInterval;
}): () => void {
  const doc = opts.doc ?? document;
  const win = opts.win ?? window;
  const every = (opts.setInterval ?? setInterval)(() => {
    const v = opts.getVideo();
    if (!v || v.paused || !v.duration) return;
    if (opts.isAsking()) return;
    opts.save(v.currentTime, v.duration);
  }, PROGRESS_PING_MS);

  // Position worth saving even when paused: they may have seeked, then left.
  const saveLast = () => {
    const v = opts.getVideo();
    if (v && v.duration && v.currentTime > 0 && !opts.isAsking()) opts.save(v.currentTime, v.duration, { now: true });
  };
  const onVisibility = () => {
    if (doc.hidden) saveLast();
  };
  doc.addEventListener("visibilitychange", onVisibility);
  win.addEventListener("pagehide", saveLast);

  return () => {
    (opts.clearInterval ?? clearInterval)(every);
    doc.removeEventListener("visibilitychange", onVisibility);
    win.removeEventListener("pagehide", saveLast);
    saveLast();
  };
}
