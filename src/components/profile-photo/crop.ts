/** Where a photo sits behind the round frame: pan as a share of the frame, zoom from 1 (just covers it) to 4. */
export type Crop = { x: number; y: number; zoom: number };
export const START: Crop = { x: 0, y: 0, zoom: 1 };
export const MAX_ZOOM = 4;

/** Size of the photo in frames when it just covers the frame, times the zoom. */
export function sizeOf(w: number, h: number, zoom: number): { w: number; h: number } {
  const short = Math.min(w, h) || 1;
  return { w: (w / short) * zoom, h: (h / short) * zoom };
}

/** Keeps the frame full of photo: no empty corner can be saved. */
export function clamp(c: Crop, w: number, h: number): Crop {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, c.zoom));
  const s = sizeOf(w, h, zoom);
  const hold = (v: number, side: number) => Math.min((side - 1) / 2, Math.max(-(side - 1) / 2, v)) + 0;
  return { x: hold(c.x, s.w), y: hold(c.y, s.h), zoom };
}

/** The square of the original photo that ends up in the frame, in its own pixels. */
export function sourceSquare(c: Crop, w: number, h: number): { sx: number; sy: number; side: number } {
  const k = clamp(c, w, h);
  const s = sizeOf(w, h, k.zoom);
  const side = Math.min(w, h) / k.zoom;
  return { sx: ((s.w - 1) / 2 - k.x) * side, sy: ((s.h - 1) / 2 - k.y) * side, side };
}
