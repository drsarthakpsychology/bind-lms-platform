import type { RawResponse } from "@/api/client";

import type { JournalEntry } from "./store";

/** The browser build's journal (GET and POST /journal), with the server's rule: one entry for one id. */
let entries: JournalEntry[] = [];
export function resetJournalMock(): void {
  entries = [];
}
export function journalRoute(method: string, path: string, body: unknown): RawResponse | null {
  if (path !== "/journal") return null;
  if (method === "POST") {
    const sent = (body as { entries: JournalEntry[] }).entries;
    for (const e of sent) entries = [...entries.filter((x) => x.id !== e.id), e];
    return { status: 200, json: { ok: true, data: { saved: sent.map((e) => e.id) } } };
  }
  return { status: 200, json: { ok: true, data: { entries: [...entries].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) } } };
}
