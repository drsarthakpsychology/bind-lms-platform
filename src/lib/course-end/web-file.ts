import "server-only";
import { NextResponse } from "next/server";
import { ApiFail, MESSAGE, STATUS } from "@/lib/app-api/respond";

/** A private file for the website: never cached, never guessed at, and streamed so a big one is not cut off. */
export function fileResponse(name: string, mimeType: string, bytes: Uint8Array): Response {
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      for (let i = 0; i < bytes.length; i += 64 * 1024) c.enqueue(bytes.subarray(i, i + 64 * 1024));
      c.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": mimeType === "text/html" ? "text/html; charset=utf-8" : mimeType,
      "Content-Disposition": `attachment; filename="${name.replace(/[^A-Za-z0-9._-]/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Run a download and answer a failure in plain words. */
export async function webFile(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ApiFail) return NextResponse.json({ error: e.message }, { status: STATUS[e.code] });
    console.error("file failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return NextResponse.json({ error: MESSAGE.server_error }, { status: 500 });
  }
}
