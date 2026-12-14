import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Share } from "react-native";

import { api } from "@/auth";
import { cohortStore } from "../api";
import { csvFile } from "../safe";

/** A file name the phone accepts: letters, digits, spaces, dashes; always ends in .csv. */
export function csvFileName(name: string): string {
  const base = name.replace(/\.csv$/i, "").replace(/[^A-Za-z0-9 _()-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "attendance";
  return `${base}.csv`;
}

/**
 * Share a spreadsheet as a real .csv file (Android and iPhone), so it opens
 * in Sheets or Excel and can be saved to Drive. Where the phone cannot share
 * a file, the text is shared instead. Returns which one happened.
 */
export async function shareCsvFile(f: { filename: string; csv: string }): Promise<"file" | "text"> {
  try {
    if (!(await Sharing.isAvailableAsync())) throw new Error("no file sharing");
    const file = new File(Paths.cache, csvFileName(f.filename));
    if (file.exists) file.delete();
    // The byte order mark tells Excel the file is UTF-8 (names with accents stay right).
    file.write(`﻿${f.csv}`);
    await Sharing.shareAsync(file.uri, { mimeType: "text/csv", UTI: "public.comma-separated-values-text", dialogTitle: f.filename });
    return "file";
  } catch {
    await Share.share({ title: f.filename, message: f.csv }).catch(() => undefined);
    return "text";
  }
}

/** The longest range the server exports in one file (src/lib/clinic/attendance-export.ts). */
export const RANGE_MAX_DAYS = 186;

/** Every session between two dates in one spreadsheet (Super Admin; an older server answers 404). */
export async function rangeCsv(from: string, to: string): Promise<{ filename: string; csv: string; sessions: number }> {
  const r = await api.get<unknown>("/clinic/admin/attendance/csv", { query: { cohort: cohortStore.get().id ?? undefined, from, to } });
  const n = (r as { sessions?: unknown } | null)?.sessions;
  return { ...csvFile(r), sessions: typeof n === "number" ? n : 0 };
}
