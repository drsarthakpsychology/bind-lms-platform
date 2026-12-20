import type { BadgeProgress, Credential } from "@/api/contract";
import { config } from "@/lib/config";
import { ISSUING_ORG, linkedInAddToProfileUrl } from "./linkedin";

/**
 * What a share card says, worked out from a badge or certificate. Pure (no
 * drawing), so the words, the wrapping and the links are tested on their own.
 */

export type CardSize = "story" | "square";
export const CARD_PX: Record<CardSize, { w: number; h: number }> = { story: { w: 1080, h: 1920 }, square: { w: 1080, h: 1080 } };

/** India's date, e.g. "6 November 2026"; empty when the phone cannot read it (never "Invalid Date"). */
export function issued(iso: string | null): string {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? "" : new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}

/** A badge's mark: the server sends one character (★, ◆, ✓, 🎓); an icon name or nothing gets the star. */
export function badgeGlyph(icon: string | null | undefined): string {
  const s = (icon ?? "").trim();
  if (!s || /^[a-z][a-z0-9-]*$/i.test(s)) return "★";
  // One character as the eye sees it (an emoji can be several code units).
  return Array.from(s).slice(0, 2).join("");
}

/** True when the mark is a word (an icon name like "flame"), not a character to draw. */
export function isIconName(icon: string | null | undefined): boolean {
  return /^[a-z][a-z0-9-]*$/i.test((icon ?? "").trim());
}

/** Only what is issued can be shared: it is what the public check page confirms. */
export function canShare(c: Credential | BadgeProgress | null | undefined): c is Credential {
  return !!c && "credentialId" in c && c.status === "issued";
}

/** The public check page. The server sends it for certificates; a badge has the same page on the website. */
export function verifyUrlOf(c: Credential): string {
  return c.verifyUrl || `${config.site.replace(/\/+$/, "")}/verify/${encodeURIComponent(c.credentialId)}`;
}

/** "vibhapsychology.com/verify/ABC" for the card: no https, short enough to read on a story. */
export function shortLink(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "");
}

/** The words that go with the image (and the whole share when the image cannot be made). */
export function shareText(c: Credential): string {
  const what = c.type === "certificate" ? "certificate" : "badge";
  return `I earned the "${c.title}" ${what} at ${ISSUING_ORG}. Check it here: ${verifyUrlOf(c)}`;
}

export function linkedInUrl(c: Credential): string {
  return linkedInAddToProfileUrl({ title: c.title, issuedOn: c.issuedAt, verifyUrl: verifyUrlOf(c), credentialId: c.credentialId });
}

/**
 * Break text into lines of at most `max` characters, at spaces; at most
 * `lines` lines, the last one ending in "..." when something was cut. A word
 * longer than a line is cut, never left to run off the card.
 */
export function wrapLines(text: string, max: number, lines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let cur = "";
  let i = 0;
  for (; i < words.length; i++) {
    let w = words[i]!;
    if (w.length > max) w = `${w.slice(0, max - 1)}-`;
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= max) {
      cur = next;
      continue;
    }
    out.push(cur);
    cur = w;
    if (out.length === lines) break;
  }
  if (out.length < lines && cur) {
    out.push(cur);
    i = words.length;
  }
  if (i < words.length && out.length) {
    const last = out[out.length - 1]!;
    out[out.length - 1] = `${last.length > max - 3 ? last.slice(0, max - 3).trimEnd() : last}...`;
  }
  return out;
}

export type CardModel = {
  size: CardSize;
  type: Credential["type"];
  /** "BADGE EARNED" or "CERTIFICATE EARNED". */
  eyebrow: string;
  /** The badge or certificate name, already broken into lines. */
  title: string[];
  /** Font size of the title, smaller when it takes more lines. */
  titleSize: number;
  /** The student's name, or null to leave the line off. */
  name: string | null;
  date: string;
  glyph: string;
  tone: string;
  /** One short line under the card. */
  line: string;
  /** The check page, short, for the card. */
  link: string;
};

export function cardModel(c: Credential, name: string | null | undefined, size: CardSize): CardModel {
  const story = size === "story";
  const cert = c.type === "certificate";
  // Characters per line at the title's size, on the card's inner width.
  const big = wrapLines(c.title, story ? 16 : 20, 3);
  const small = wrapLines(c.title, story ? 22 : 26, 3);
  const useBig = big.length <= 2 && !big.some((l) => l.endsWith("..."));
  const who = (name ?? "").trim();
  return {
    size,
    type: c.type,
    eyebrow: cert ? "CERTIFICATE EARNED" : "BADGE EARNED",
    title: useBig ? big : small,
    titleSize: useBig ? (story ? 84 : 72) : story ? 62 : 54,
    name: who ? wrapLines(who, story ? 28 : 32, 1)[0] ?? null : null,
    date: issued(c.issuedAt),
    glyph: badgeGlyph(c.icon),
    tone: c.tone,
    line: cert ? "Clinical psychology, learnt by doing." : "One more step in clinical psychology.",
    link: shortLink(verifyUrlOf(c)),
  };
}
