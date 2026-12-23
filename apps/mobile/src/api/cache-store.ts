import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Files from "expo-file-system/legacy";
import { Platform } from "react-native";

/**
 * Where the phone keeps its copy of the server's answers. On Android each
 * copy is a file in the app's own private folder: AsyncStorage there is one
 * database row, which cannot be read back over about 2 MB. (allowBackup is
 * off, so it never leaves the phone.) iPhone's AsyncStorage already keeps big
 * values in files, outside backups, so it stays in use there and on the web.
 *
 * A copy is written beside the old one and then moved over it, so a phone
 * that dies mid-write keeps the last good copy.
 */
export type TextStorage = { getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>; removeItem: (k: string) => Promise<void> };

type FileApi = Pick<typeof Files, "getInfoAsync" | "readAsStringAsync" | "writeAsStringAsync" | "moveAsync" | "deleteAsync" | "makeDirectoryAsync">;

export function fileStorage(dir: string, files: FileApi, old: TextStorage): TextStorage {
  const path = (k: string) => `${dir}${k.replace(/[^A-Za-z0-9._-]/g, "_")}.json`;
  let made: Promise<void> | null = null;
  const folder = () => (made ??= files.makeDirectoryAsync(dir, { intermediates: true }).catch(() => undefined));
  return {
    getItem: async (k) => {
      if ((await files.getInfoAsync(path(k))).exists) return files.readAsStringAsync(path(k));
      // The copy an older build left in AsyncStorage: read once (its unsent work is still sent).
      return old.getItem(k);
    },
    setItem: async (k, v) => {
      await folder();
      await files.writeAsStringAsync(`${path(k)}.new`, v);
      await files.moveAsync({ from: `${path(k)}.new`, to: path(k) });
      await old.removeItem(k).catch(() => undefined);
    },
    removeItem: async (k) => {
      await Promise.all([files.deleteAsync(path(k), { idempotent: true }), files.deleteAsync(`${path(k)}.new`, { idempotent: true }), old.removeItem(k)].map((p) => p.catch(() => undefined)));
    },
  };
}

export const cacheStorage: TextStorage = Platform.OS === "android" && Files.documentDirectory ? fileStorage(`${Files.documentDirectory}saved/`, Files, AsyncStorage) : AsyncStorage;
