/**
 * Phone tap rules for the lecture player, kept pure so they can be tested.
 * Only how taps show the controls, play, and seek. Nothing here touches the
 * stream, the token or the watermark.
 */

/** How long the controls stay up after a tap while the video plays. */
export const TOUCH_CONTROLS_HIDE_MS = 3000;

/** Two taps closer than this are a double tap (seek). */
export const DOUBLE_TAP_MS = 300;

type TouchLike = {
  touches?: ArrayLike<{ clientX: number }>;
  changedTouches?: ArrayLike<{ clientX: number }>;
};

/**
 * Where the finger was. On touchend `touches` is empty (the finger has left),
 * so the lifted finger is read from `changedTouches`.
 */
export function tapClientX(e: TouchLike): number {
  return e.changedTouches?.[0]?.clientX ?? e.touches?.[0]?.clientX ?? 0;
}

export type TapAction =
  | { kind: "seek"; by: -10 | 10 }
  | { kind: "play" }
  | { kind: "show" }
  | { kind: "hide" };

/**
 * One tap on the picture:
 * - a second tap within DOUBLE_TAP_MS seeks 10 s back (left half) or forward (right half);
 * - paused: plays (like every phone video app);
 * - playing with the controls hidden: shows them;
 * - playing with the controls up: hides them.
 */
export function tapAction({
  prev,
  now,
  x,
  rect,
  paused,
  controlsVisible,
}: {
  prev: { time: number; x: number } | null;
  now: number;
  x: number;
  rect: { left: number; width: number };
  paused: boolean;
  controlsVisible: boolean;
}): TapAction {
  if (prev && now - prev.time < DOUBLE_TAP_MS) {
    return { kind: "seek", by: x < rect.left + rect.width / 2 ? -10 : 10 };
  }
  if (paused) return { kind: "play" };
  return controlsVisible ? { kind: "hide" } : { kind: "show" };
}

/** Can this browser set a video's volume? iPhone and iPad only have the side buttons (a page can still mute). */
export function canSetVolume(nav: { userAgent: string; maxTouchPoints?: number } | undefined = typeof navigator === "undefined" ? undefined : navigator): boolean {
  if (!nav) return true;
  if (/iPhone|iPad|iPod/.test(nav.userAgent)) return false;
  // An iPad says it is a Mac; no Mac has a touch screen.
  return !(/Macintosh/.test(nav.userAgent) && (nav.maxTouchPoints ?? 0) > 1);
}
