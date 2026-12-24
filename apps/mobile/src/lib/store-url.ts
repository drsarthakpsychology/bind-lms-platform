import { Platform } from "react-native";

/** The update address for this phone. The server sends one for each kind ({ android, ios }); a plain text is Android's. */
export function storeUrlOf(v: unknown, os: string = Platform.OS): string | null {
  const one = typeof v === "string" ? { android: v } : ((v ?? {}) as Record<string, unknown>);
  const url = one[os === "ios" ? "ios" : "android"];
  return typeof url === "string" && url.startsWith("https://") ? url : null;
}
