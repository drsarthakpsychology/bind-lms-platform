import { requireOptionalNativeModule } from "expo";

type ClipboardModule = { getStringAsync: (options?: object) => Promise<string>; hasStringAsync?: () => Promise<boolean> };
let clip: ClipboardModule | null | undefined;
/**
 * The phone's clipboard, when this build has the clipboard module
 * (expo-clipboard, in package.json from round 12; its native name is
 * "ExpoClipboard"). Read as an optional module rather than imported, so an
 * older build without it gets null instead of a crash at start: the paste
 * button stays hidden and the field's own long-press Paste still works.
 */
export function clipboard(): ClipboardModule | null {
  if (clip !== undefined) return clip;
  try {
    clip = requireOptionalNativeModule<ClipboardModule>("ExpoClipboard");
  } catch {
    clip = null;
  }
  return clip;
}
/** Tests only. */
export function setClipboardForTest(m: ClipboardModule | null | undefined): void {
  clip = m;
}

/** The text on the clipboard, or "" when there is none or it cannot be read. */
export async function readClipboard(): Promise<string> {
  const m = clipboard();
  if (!m) return "";
  try {
    const s = await m.getStringAsync({});
    return typeof s === "string" ? s : "";
  } catch {
    return "";
  }
}
