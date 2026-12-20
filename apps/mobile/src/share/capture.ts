import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { PixelRatio, Platform, Share } from "react-native";

import type { CardSvgHandle } from "./card";
import { CARD_PX, type CardSize } from "./card-model";

/**
 * Turns the drawn share card into a PNG and opens the phone's share sheet.
 * No new native part: react-native-svg (already in the app) draws the card
 * into a bitmap, expo-file-system saves it, expo-sharing shares it. When any
 * step fails (an old phone, no share sheet for files), the link is shared as
 * text instead, so the button always does something.
 */

/** The card as PNG bytes in base64, at full size (1080 wide). Rejects after a few seconds rather than hang. */
export function cardPng(svg: CardSvgHandle | null, size: CardSize): Promise<string> {
  const { w, h } = CARD_PX[size];
  // iPhone draws at the screen's scale: ask for points so the PNG comes out 1080 pixels wide.
  const scale = Platform.OS === "ios" ? PixelRatio.get() : 1;
  return new Promise((resolve, reject) => {
    if (!svg || typeof svg.toDataURL !== "function") return reject(new Error("no card"));
    const t = setTimeout(() => reject(new Error("card took too long")), 6000);
    try {
      svg.toDataURL(
        (b64) => {
          clearTimeout(t);
          const clean = (b64 ?? "").replace(/\s+/g, "");
          if (clean.length < 100) reject(new Error("empty card"));
          else resolve(clean);
        },
        { width: Math.round(w / scale), height: Math.round(h / scale) },
      );
    } catch (e) {
      clearTimeout(t);
      reject(e instanceof Error ? e : new Error("card failed"));
    }
  });
}

/** A file name the phone accepts. */
export function cardFileName(id: string, size: CardSize): string {
  const base = id.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/-+/g, "-").slice(0, 60) || "vibha";
  return `vibha-${base}-${size}.png`;
}

/** Share the card image; the link as text when the image cannot be made or shared. Returns which one happened. */
export async function shareCard(input: { svg: CardSvgHandle | null; size: CardSize; id: string; text: string; title: string }): Promise<"image" | "text" | "none"> {
  try {
    if (!(await Sharing.isAvailableAsync())) throw new Error("no file sharing");
    const b64 = await cardPng(input.svg, input.size);
    const file = new File(Paths.cache, cardFileName(input.id, input.size));
    if (file.exists) file.delete();
    await file.write(b64, { encoding: "base64" });
    await Sharing.shareAsync(file.uri, { mimeType: "image/png", UTI: "public.png", dialogTitle: input.title });
    return "image";
  } catch {
    return shareLinkText(input.text, input.title);
  }
}

/** The words and the check link, through the phone's share sheet. */
export async function shareLinkText(text: string, title?: string): Promise<"text" | "none"> {
  try {
    await Share.share({ message: text, ...(title ? { title } : {}) });
    return "text";
  } catch {
    return "none";
  }
}
