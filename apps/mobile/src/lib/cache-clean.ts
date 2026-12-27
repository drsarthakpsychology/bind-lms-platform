import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";

import { onRealSignOut } from "./real-sign-out";

/**
 * Files the app made or fetched to show or share once: lists with names and phone numbers, a data copy,
 * certificates, pages of a case PDF, the copy of a picked PDF or photo. Most go when their page closes, but
 * not after a share or when the app was stopped in between, so logging out removes what is left. Case PDFs
 * that wait to be sent are kept elsewhere (src/next/day/send.ts) and are not touched.
 */
const MADE = /\.(pdf|csv|html|png|jpe?g|bin|m4a)$/i;
const PICKED = new Set(["DocumentPicker", "ImagePicker", "ImageManipulator"]);

export function clearCacheFiles(): void {
  if (Platform.OS === "web") return;
  let all: (File | Directory)[] = [];
  try {
    all = new Directory(Paths.cache).list();
  } catch {
    return;
  }
  for (const x of all) {
    try {
      if (x instanceof Directory ? PICKED.has(x.name) : MADE.test(x.name)) x.delete();
    } catch {
      /* in use or gone already */
    }
  }
}

onRealSignOut(clearCacheFiles);
