import { pickReaction, type Reaction } from "@/lib/reactions/pick";
import { readReactionsOn } from "@/lib/reactions/prefs";
import { stickerSrc, type Mood } from "@/lib/reactions/stickers";
import { SOCH_SHOW_MS, sochLine, sochPlaceFor, sochQuiet, whoShows, type SochPlace, type SochRound } from "@/lib/soch/places";
import { readSochOn } from "@/lib/soch/prefs";

/**
 * The one reaction on screen (app wide). Quiz screens ask for one through
 * useReaction(); the ReactionLayer in the app shell draws it. Kept outside
 * React so any screen can fire one without a provider.
 */

/** A cat or dog sticker with its line, or Soch (`soch` is his place) with his. */
export type Shown = (Reaction | { mood: Mood; line: string; soch: SochPlace }) & { key: number };

/** The kind of round, and what the question (or the finished round) is about. Soch only joins when both are given. */
export type SochCtx = { round?: SochRound; about?: string; /** The questions shown on the finished round's own screen. */ beside?: string };
let lastSoch = 0;

let current: Shown | null = null;
let lastAt = 0;
let seq = 0;
/** Bumped by a full dismiss, so a reaction still loading never lands afterwards. */
let gen = 0;
const subs = new Set<() => void>();

function emit() {
  for (const cb of subs) cb();
}

export function subscribeShown(cb: () => void): () => void {
  subs.add(cb);
  return () => subs.delete(cb);
}
export const getShown = (): Shown | null => current;
export const getShownServer = (): Shown | null => null;

/** When the last reaction was asked for (for the 15 s throttle). */
export function lastShownAt(): number {
  return lastAt;
}

/** Let the right/wrong mark land first, then show (once the sticker has loaded, or 0.8 s at most). */
const SETTLE_MS = 320;
const LOAD_CAP_MS = 800;

export function showReaction(mood: Mood): void {
  if (typeof window === "undefined" || !readReactionsOn()) return;
  lastAt = Date.now();
  const r = pickReaction(mood);
  const t0 = lastAt;
  const mine = gen;
  const img = new Image();
  img.decoding = "async";
  img.src = stickerSrc(r.sticker.id);
  const loaded = typeof img.decode === "function" ? img.decode().catch(() => undefined) : Promise.resolve();
  void Promise.race([loaded, new Promise((res) => setTimeout(res, LOAD_CAP_MS))]).then(() => {
    setTimeout(
      () => {
        if (mine !== gen || !readReactionsOn()) return;
        current = { ...r, key: ++seq };
        emit();
      },
      Math.max(0, SETTLE_MS - (Date.now() - t0)),
    );
  });
}

/** Close the reaction on screen. With no key, also cancel any still loading (an end screen took over). */
export function dismissReaction(key?: number): void {
  if (key === undefined) gen++;
  if (!current || (key !== undefined && current.key !== key)) return;
  current = null;
  emit();
}

/** Tests only. */
export function resetReactionStore(): void {
  current = null;
  lastAt = 0;
  lastSoch = 0;
  emit();
}

/** Soch, or a sticker, or nobody (lib/soch/places decides). `why` is "end" for a finished round. */
export function showFor(mood: Mood, why: Parameters<typeof whoShows>[0]["why"], ctx: SochCtx = {}): void {
  if (typeof window === "undefined") return;
  const now = Date.now();
  const who = whoShows({ why, ...ctx, sochOn: readSochOn() && !sochQuiet(window.location.pathname), funnyOn: readReactionsOn(), lastSochAt: lastSoch, now, rand: Math.random });
  if (who === "sticker") return showReaction(mood);
  if (who !== "soch") return;
  lastAt = lastSoch = now;
  const place = sochPlaceFor(mood, why === "end");
  const mine = gen;
  setTimeout(() => {
    if (mine !== gen || !readSochOn()) return;
    current = { mood, line: sochLine(place, Math.random), soch: place, key: ++seq };
    emit();
  }, SETTLE_MS);
}

/** How long this one stays: Soch leaves sooner than a sticker. */
export const stayMs = (r: Shown, sticker: number): number => ("soch" in r ? SOCH_SHOW_MS : sticker);

/** A round has ended: no throttle, and it replaces anything on screen. */
export function showEndReaction(mood: Mood, ctx?: SochCtx): void {
  lastAt = 0;
  showFor(mood, "end", ctx);
}
