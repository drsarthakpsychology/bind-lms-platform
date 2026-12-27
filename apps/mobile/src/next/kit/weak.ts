import * as Device from "expo-device";
import { Platform } from "react-native";

const GB = 1024 * 1024 * 1024;
/** About 2 GB of memory or less, or Android 10 or older. iPhones and the web never count as weak. */
export function weakBy(os: string, memory: number | null, version: number | string | undefined): boolean {
  if (os !== "android") return false;
  const v = Number(version);
  return (memory !== null && memory > 0 && memory <= 2.2 * GB) || (v > 0 && v <= 29);
}
let known: boolean | undefined;
/** Worked out once. On a weak phone only the big effects go: the growing page, flying pieces, wide shadows. */
export function isWeakPhone(): boolean {
  if (known === undefined) {
    let memory: number | null = null;
    try {
      memory = Device.totalMemory ?? null;
    } catch {
      memory = null;
    }
    known = weakBy(Platform.OS, memory, Platform.Version);
  }
  return known;
}
