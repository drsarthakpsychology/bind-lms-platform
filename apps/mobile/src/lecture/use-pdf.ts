import { File } from "expo-file-system";
import * as React from "react";

import { pdfPages, type RenderedPage } from "../../modules/pdf-pages/src";
import { reasonOf } from "@/api/errors";
import type { Material } from "@/api/contract";
import { session } from "@/auth";
import { config } from "@/lib/config";
import { fileFor, holdFiles, type Held } from "./held-files";
import { absoluteUrl } from "./material-rules";

export type PdfDoc = { phase: "loading" } | { phase: "ready"; path: string; pages: number } | { phase: "error"; message: string };

/** The file itself, in the app's private cache until `held` is dropped. Nothing is left when it fails half way. */
async function fetchFile(m: Material, ending: string, held: Held): Promise<string> {
  const target = fileFor(m.id, ending);
  try {
    const file = await File.downloadFileAsync(absoluteUrl(m.filePath ?? ""), target, { headers: await session.authHeaders() });
    held.add(file.uri);
    return file.uri;
  } catch (e) {
    held.add(target.uri);
    throw e;
  }
}

/**
 * A lecture's PDF drawn page by page by the phone's own reader (modules/pdf-pages). The file and the pictures of its
 * pages live in the app's private cache and are deleted when the page closes (./held-files.ts): nothing stays on the phone.
 * `sample`: a mock build or a phone without the reader.
 */
export function usePdf(m: Material, pixels: number, attempt: number): { sample: boolean; doc: PdfDoc; pages: Record<number, RenderedPage> } {
  const [doc, setDoc] = React.useState<PdfDoc>({ phase: "loading" });
  const [pages, setPages] = React.useState<Record<number, RenderedPage>>({});
  const files = React.useRef<Held | null>(null);
  const sample = config.apiMode === "mock" || !pdfPages.available();
  React.useEffect(() => {
    if (sample) return;
    let live = true;
    const held = holdFiles();
    files.current = held;
    void (async () => {
      setDoc({ phase: "loading" });
      try {
        const path = await fetchFile(m, "pdf", held);
        if (!live) return;
        const count = await pdfPages.pageCount(path);
        if (live) setDoc({ phase: "ready", path, pages: count });
      } catch (e) {
        if (live) setDoc({ phase: "error", message: reasonOf(e) });
      }
    })();
    return () => {
      live = false;
      held.drop();
    };
  }, [m, sample, attempt]);
  // One page after another; each shows as soon as it is ready.
  React.useEffect(() => {
    if (doc.phase !== "ready") return;
    let live = true;
    const held = files.current;
    void (async () => {
      for (let i = 0; i < doc.pages && live; i++) {
        try {
          const p = await pdfPages.renderPage(doc.path, i, pixels);
          held?.add(p.uri);
          if (live) setPages((r) => ({ ...r, [i]: p }));
        } catch {
          /* its place stays empty */
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [doc, pixels]);
  return { sample, doc, pages };
}

export type PictureFile = { phase: "loading" } | { phase: "ready"; uri: string } | { phase: "error"; message: string };

/**
 * A lecture's picture. It is fetched to the app's private cache and deleted when the page closes: shown straight from
 * its address, the phone's picture store kept a copy of its own.
 */
export function usePicture(m: Material, attempt: number): PictureFile {
  const [file, setFile] = React.useState<PictureFile>({ phase: "loading" });
  React.useEffect(() => {
    if (config.apiMode === "mock") return;
    let live = true;
    const held = holdFiles();
    void (async () => {
      setFile({ phase: "loading" });
      try {
        const uri = await fetchFile(m, (m.format ?? "").replace(/[^a-z0-9]/gi, "").toLowerCase() || "jpg", held);
        if (live) setFile({ phase: "ready", uri });
      } catch (e) {
        if (live) setFile({ phase: "error", message: reasonOf(e) });
      }
    })();
    return () => {
      live = false;
      held.drop();
    };
  }, [m, attempt]);
  return file;
}
