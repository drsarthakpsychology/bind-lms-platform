import "server-only";
import { cache } from "react";
import { appContext, requestMemo } from "@/lib/app-api/context";

/** Lives as long as the page being drawn. Outside a page (a Server Action, a job, a route) every call gets a new, empty one: nothing is kept. */
const pageReads = cache(() => new Map<string, Promise<unknown>>());

/**
 * One answer for a read that several parts of one page ask for, when the read
 * takes something React's cache() cannot compare (a database client). It keeps
 * the finished answer; ./read-once.ts shares single questions of one client.
 *
 * Kept only where nothing is written in between: while the website draws a
 * page, and during a GET from the app (requestMemo). A Server Action or an app
 * save reads afresh each time, so what was just saved is always seen.
 *
 * Everybody gets the same object: read it, never change it. A failed read is
 * not kept.
 */
export function keepForPage<T>(key: string, load: () => Promise<T>): Promise<T> {
  const app = appContext();
  if (app) return app.reading ? requestMemo(key, load) : load();
  const kept = pageReads();
  const hit = kept.get(key) as Promise<T> | undefined;
  if (hit) return hit;
  const read = load();
  kept.set(key, read);
  read.catch(() => kept.delete(key));
  return read;
}
